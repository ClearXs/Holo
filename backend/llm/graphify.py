from datetime import datetime
import json
import pathlib
import shutil
from typing import Any, AsyncGenerator, Dict, List, Optional, Tuple, Type
import uuid

from fastapi import UploadFile
from graphiti_core import Graphiti
from pydantic import BaseModel, EmailStr, create_model
from sqlmodel import Session, col, select
from backend.configure import Configure
from backend.llm.util import get_llm, get_model, get_models, is_document
from backend.models import Episode, GraphSchema, Knowledge

from llama_index.core import SimpleDirectoryReader
from llama_index.core.base.llms.types import ChatMessage, MessageRole

from graphiti_core.cross_encoder import OpenAIRerankerClient
from graphiti_core.embedder import OpenAIEmbedder, OpenAIEmbedderConfig
from graphiti_core.llm_client import LLMConfig, OpenAIClient
from graphiti_core.nodes import EpisodeType

from backend.see import GenEvent


class EpisodeEntity(BaseModel):
    name: str
    episode_body: str
    source_description: str
    reference_time: datetime
    source: EpisodeType
    group_id: str
    uuid: str
    entity_types: Dict[str, BaseModel]


class Graphify:
    def __init__(self, episode: Episode):
        self.episode = episode

    async def do_graph(self):
        error = self._prepose_check()
        if error is not None:
            raise error

        self._update_episode_pending()

        try:
            params = self.episode.params
            client = get_client(
                model=params.model, embeddings_model=params.embeddings_model, rerank_model=params.rerank_model)
            entity = self._build_entity()
            client.add_episode(name=entity.name,
                               episode_body=entity.episode_body,
                               source_description=entity.source_description,
                               reference_time=entity.reference_time,
                               source=entity.source,
                               group_id=entity.group_id,
                               uuid=entity.uuid,
                               entity_types=entity.entity_types)
        except Exception as e:
            self._update_episode_error(e)
            return
        finally:
            if client is not None:
                await client.close()

        self._update_episode_success()

    async def do_graph_gen(self) -> AsyncGenerator[GenEvent, None]:
        yield GenEvent.START()

        error = self._prepose_check()

        if error is not None:
            yield GenEvent.ERROR(str(error))
            return

        self._update_episode_pending()

        try:
            params = self.episode.params
            yield GenEvent.MESSAGE("Initializing Graphiti client...")
            client = get_client(
                model_name=params['model'], embeddings_model_name=params['embeddings_model'], rerank_model_name=params['rerank_model'])
            if client is None:
                yield GenEvent.ERROR("Failed to initialize Graphiti client.")
                return

            yield GenEvent.MESSAGE("Building entity for episode...")
            entity = self._build_entity()
            if entity is None:
                yield GenEvent.ERROR("Failed to build entity for episode.")
                return

            try:
                client.remove_episode(uuid=entity.id)
            except Exception as e:
                pass

            yield GenEvent.MESSAGE("Adding entity for episode...")
            client.add_episode(name=entity.name,
                               episode_body=entity.episode_body,
                               source_description=entity.source_description,
                               reference_time=entity.reference_time,
                               source=entity.source,
                               group_id=entity.group_id,
                               uuid=entity.uuid,
                               entity_types=entity.entity_types)
        except Exception as e:
            self._update_episode_error(e)
            return
        finally:
            if client is not None:
                await client.close()

        self._update_episode_success()

    def _prepose_check(self) -> Exception | None:
        if self.episode.knowledge_id is None:
            return ValueError("episode unbind knowledge")

        params = self.episode.params

        model = params['model']
        embeddings_model = params['embeddings_model']

        if model is None or embeddings_model is None:
            return ValueError("Model and embeddings model must be specified.")

        return None

    def _update_episode_pending(self):
        with Session(Configure.database.engine) as session:
            stmt = select(Episode).where(Episode.id == self.episode.id)
            db_episode = session.exec(stmt).first()
            db_episode.status = 'pending'
            session.add(db_episode)
            session.commit()

    def _update_episode_error(self, e: Exception):
        with Session(Configure.database.engine) as session:
            stmt = select(Episode).where(Episode.id == self.episode.id)
            db_episode = session.exec(stmt).first()
            db_episode.status = 'error'
            db_episode.err_message = str(e)
            session.add(db_episode)
            session.commit()

    def _update_episode_success(self):
        with Session(Configure.database.engine) as session:
            stmt = select(Episode).where(Episode.id == self.episode.id)
            db_episode = session.exec(stmt).first()
            db_episode.status = 'success'
            session.add(db_episode)
            session.commit()

    def _build_graph_json_schema(self) -> List[Dict[str, Any]]:
        params = self.episode.params
        schema_id = params.schema_id
        graph_schema: List[Dict[str, Any]] = []

        # if ahead of select graph schema
        if schema_id is not None:
            with Session(Configure.database.engine) as session:
                stmt = select(GraphSchema).where(
                    col(GraphSchema.id).in_(schema_id))
                db_schema_list = session.exec(stmt).all()
                for db_schema in db_schema_list:
                    if db_schema is not None:
                        graph_schema.append(db_schema)

        if len(graph_schema) > 0:
            return graph_schema

        # adopt llm extraction episode schema type
        extraction_json_schema_prompt = Configure.config.prompts.extraction_json_schema_prompt

        llm = get_llm(params.model)
        content = params.json if params.method == 'json' else params.text
        res = llm.chat([ChatMessage(role=MessageRole.SYSTEM, content=extraction_json_schema_prompt),
                        ChatMessage(role=MessageRole.USER, content=content)])
        content = res.message.content
        content = content.replace('```json', '')
        content = content.replace('```', '')
        return [json.loads(content)]

    def _json_schema_transform_pydantic(self) -> Dict[str, BaseModel]:
        json_schema = self._build_graph_json_schema()
        pydantic_models = {}

        for schema in json_schema.get("definitions", {}).values():
            model = Graphify.json_schema_to_pydantic(schema)
            pydantic_models[schema.get("title", "DynamicModel")] = model

        return pydantic_models

    def _build_entity(self):
        params = self.episode.params
        entity = EpisodeEntity(
            name=self.episode.name,
            episode_body=self.episode.body,
            source_description=self.episode.description,
            reference_time=datetime.now(),
            source=params['method'],
            group_id=self.episode.knowledge_id,
            uuid=str(self.episode.id),
            entity_types=self._json_schema_transform_pydantic()
        )
        return entity

    @staticmethod
    def json_schema_to_pydantic(json_schema: Dict[str, Any], name: str = None) -> Type[BaseModel]:
        if name is None:
            name = json_schema.get("title", "DynamicModel")

        properties = json_schema.get("properties", {})
        required = set(json_schema.get("required", []))
        fields = {}

        for field_name, field_schema in properties.items():
            field_type, _ = Graphify.resolve_type(field_schema)
            default = field_schema.get("default", ...)
            if field_name not in required:
                field_type = Optional[field_type]
                default = field_schema.get("default", None)
            fields[field_name] = (field_type, default)

        return create_model(name, **fields)

    @staticmethod
    def resolve_type(field: dict) -> Tuple[Any, bool]:
        """
        Return the Python type and whether the field is optional.
        """
        format_ = field.get("format")
        json_type = field.get("type")

        if format_ == "email":
            return EmailStr, True
        if format_ == "date-time":
            return datetime, True

        if json_type == "string":
            return str, True
        if json_type == "integer":
            return int, True
        if json_type == "number":
            return float, True
        if json_type == "boolean":
            return bool, True
        if json_type == "array":
            item_type, _ = Graphify.resolve_type(field.get("items", {}))
            return List[item_type], True
        if json_type == "object":
            nested_model = Graphify.json_schema_to_pydantic(field)
            return nested_model, True

        return Any, True


async def extraction_json_schema(knowledge_id: str, extraction_prompt: str, files: List[UploadFile]):
    # read files
    for temp_file in files:
        if is_document(temp_file.filename):
            temp_path = await _write_temp_file(temp_file)

    documents = SimpleDirectoryReader(temp_path.parent).load_data()

    # remove temp files
    shutil.rmtree(temp_path.parent, ignore_errors=True)

    file_content = "".join([doc.get_content() for doc in documents])

    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        knowledge = session.exec(stmt).one()
        settings = knowledge.settings
        model = settings.get(
            'model', 'gpt-4o') if settings else Configure.config.llm

        llm = get_model(model=model)

        res = llm.chat([ChatMessage(role=MessageRole.SYSTEM, content=extraction_prompt),
                        ChatMessage(role=MessageRole.USER, content=file_content)])
        content = res.message.content
        content = content.replace('```json', '')
        content = content.replace('```', '')

        return json.loads(content)


async def _write_temp_file(file: UploadFile):
    today = datetime.now()
    format_today = today.strftime("%Y-%m-%d")

    base_dir = pathlib.Path(Configure.data_dir).joinpath(
        "temp").joinpath(format_today)
    if base_dir.exists() is False:
        base_dir.mkdir(parents=True, exist_ok=True)

    file_path = base_dir.joinpath(file.filename)
    data = await file.read()
    with open(file_path, "wb") as f:
        f.write(data)
    return file_path.absolute()


def get_client(model_name: str, embeddings_model_name: str, rerank_model_name: Optional[str] = None) -> Graphiti:
    models = get_models([model_name, embeddings_model_name, rerank_model_name])
    model = models.get(model_name)
    embeddings_model = models.get(embeddings_model_name)
    rerank_model = models.get(rerank_model_name)

    if model is None or embeddings_model is None:
        raise ValueError("model and embedding_model must be not null")

    llm_client = OpenAIClient(config=LLMConfig(api_key=model.api_key,
                                               base_url=model.base_url, model=model.model))
    embedding_client = OpenAIEmbedder(config=OpenAIEmbedderConfig(base_url=embeddings_model.base_url,
                                                                  api_key=embeddings_model.api_key,
                                                                  embedding_model=embeddings_model.model))

    neo4j_url = Configure.config.neo4j.url
    neo4j_user = Configure.config.neo4j.username
    neo4j_password = Configure.config.neo4j.password

    if rerank_model is None:
        return Graphiti(neo4j_url, neo4j_user, neo4j_password, llm_client=llm_client, embedder=embedding_client)

    rerank_client = OpenAIRerankerClient(config=LLMConfig(api_key=rerank_model.api_key,
                                                          base_url=rerank_model.base_url, model=rerank_model.model))

    return Graphiti(neo4j_url, neo4j_user, neo4j_password, llm_client=llm_client, embedder=embedding_client,
                    cross_encoder=rerank_client)
