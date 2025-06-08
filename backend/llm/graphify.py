import asyncio
from datetime import datetime
import json
from typing import Any, AsyncGenerator, Dict, List, Optional, Tuple, Type
import uuid

from fastapi import UploadFile
from graphiti_core import Graphiti
from pydantic import BaseModel, EmailStr, create_model
from sqlmodel import Session, select
from backend.configure import Configure
from backend.llm.util import get_model_key, get_model_keys, read_upload_file_content
from backend.models import Episode, GraphSchema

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
    entity_types: Optional[Dict[str, BaseModel]] = None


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
                model_name=params['model'], embeddings_model_name=params['embeddings_model'], rerank_model_name=params['rerank_model'])
            entity = self._build_entity()

            try:
                await client.remove_episode(episode_uuid=entity.uuid)
            except Exception as e:
                pass

            r = await client.add_episode(name=entity.name,
                                         episode_body=entity.episode_body,
                                         source_description=entity.source_description,
                                         reference_time=entity.reference_time,
                                         source=entity.source,
                                         group_id=entity.group_id,
                                         #  entity_types=entity.entity_types
                                         )
            graphiti_episode_uuid = r.episode.uuid
            self._update_episode_success(
                graphiti_episode_uuid=graphiti_episode_uuid)

        except Exception as e:
            self._update_episode_error(e)
            raise e
        finally:
            if client is not None:
                await client.close()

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
                await client.remove_episode(episode_uuid=entity.uuid)
            except Exception as e:
                yield GenEvent.ERROR(str(e))

            yield GenEvent.MESSAGE("Adding entity for episode...")
            r = await client.add_episode(name=entity.name,
                                         episode_body=entity.episode_body,
                                         source_description=entity.source_description,
                                         reference_time=entity.reference_time,
                                         source=entity.source,
                                         group_id=entity.group_id,
                                         uuid=entity.uuid,
                                         #    entity_types=entity.entity_types
                                         )
            yield GenEvent.MESSAGE(f"Entity added with response: {json.dumps(r)}")
        except Exception as e:
            self._update_episode_error(e)
            yield GenEvent.ERROR(str(e))
            return
        finally:
            if client is not None:
                await client.close()

        self._update_episode_success()

    async def remove(self):
        params = self.episode.params
        client = get_client(
            model_name=params['model'], embeddings_model_name=params['embeddings_model'], rerank_model_name=params['rerank_model'])
        await client.remove_episode(episode_uuid=self.episode.graphiti_episode_uuid)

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

    def _update_episode_success(self, graphiti_episode_uuid: str | None = None):
        with Session(Configure.database.engine) as session:
            stmt = select(Episode).where(Episode.id == self.episode.id)
            db_episode = session.exec(stmt).first()
            db_episode.status = 'success'
            db_episode.graphiti_episode_uuid = graphiti_episode_uuid
            session.add(db_episode)
            session.commit()

    def _build_graph_json_schema(self) -> Dict[str, Any] | None:
        params = self.episode.params
        schema_id = params['schema_id']
        # if ahead of select graph schema
        if schema_id is not None:
            with Session(Configure.database.engine) as session:
                stmt = select(GraphSchema).where(GraphSchema.id == schema_id)
                db_schema = session.exec(stmt).first()
                if db_schema is not None:
                    return db_schema.graph_schema

        return None

    def _json_schema_transform_pydantic(self) -> Dict[str, BaseModel]:
        json_schema = self._build_graph_json_schema()
        pydantic_models: Dict[str, BaseModel] = {}

        if json_schema is None:
            return pydantic_models

        json_content = self.episode.params.get('json', '{}')

        model_class = json_schema_to_pydantic(json_schema)
        try:
            model = model_class.model_validate_json(json_content)
        except Exception as e:
            model = model_class()

        pydantic_models[json_schema.get("title", "DynamicModel")] = model

        return pydantic_models

    def _build_entity(self):
        params = self.episode.params
        method = params['method']
        body = params['text'] if method == 'text' or method == 'message' else params['json']
        entity = EpisodeEntity(
            name=self.episode.name,
            episode_body=body,
            source_description=self.episode.description,
            reference_time=datetime.now(),
            source=method,
            group_id=str(self.episode.knowledge_id),
            uuid=str(self.episode.id),
            # entity_types=self._json_schema_transform_pydantic(
            # ) if params['method'] == 'json' else None
        )
        return entity


async def extraction_json_schema(model: str, extraction_prompt: str, files: List[UploadFile]):
    file_content = await read_upload_file_content(files=files)

    llm = get_model_key(model).getLLM()

    if llm is None:
        raise ValueError("LLM client is not initialized.")

    res = llm.chat([ChatMessage(role=MessageRole.SYSTEM, content=extraction_prompt),
                    ChatMessage(role=MessageRole.USER, content=file_content)])
    content = res.message.content
    content = content.replace('```json', '')
    content = content.replace('```', '')

    return json.loads(content)


def get_client(model_name: str, embeddings_model_name: str, rerank_model_name: Optional[str] = None) -> Graphiti:
    model_keys = get_model_keys(
        [model_name, embeddings_model_name, rerank_model_name])
    model = model_keys.get(model_name)
    embeddings_model = model_keys.get(embeddings_model_name)
    rerank_model = model_keys.get(rerank_model_name)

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


def json_schema_to_pydantic(json_schema: Dict[str, Any], name: str = None) -> Type[BaseModel]:
    if name is None:
        name = json_schema.get("title", "DynamicModel")

    properties = json_schema.get("properties", {})
    required = set(json_schema.get("required", []))
    fields = {}

    for field_name, field_schema in properties.items():
        field_type, _ = resolve_type(field_schema)
        default = field_schema.get("default", ...)
        if field_name not in required:
            field_type = Optional[field_type]
            default = field_schema.get("default", None)
        fields[field_name] = (field_type, default)

    return create_model(name, **fields)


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
        item_type, _ = resolve_type(field.get("items", {}))
        return List[item_type], True
    if json_type == "object":
        nested_model = json_schema_to_pydantic(field)
        return nested_model, True

    return Any, True
