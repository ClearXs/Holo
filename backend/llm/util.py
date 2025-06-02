from typing import Dict, List, Optional
from pydantic import BaseModel
from sqlmodel import Session, select
from backend.configure import Configure
from langfuse.llama_index import LlamaIndexCallbackHandler
from llama_index.core import Settings
from llama_index.llms.openllm import OpenLLM
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.core.callbacks import CallbackManager
from llama_index.core.indices.keyword_table import KeywordTableIndex
from llama_index.core.embeddings import BaseEmbedding
from llama_index.core.memory import ChatMemoryBuffer
from llama_index.core.constants import DEFAULT_TEMPERATURE

from backend.llm.cost_callback_manager import CostCallbackHandler
from backend.llm.types import ChatStoreOptions, ModelOptions
from backend.models import Model, Vendor
from llama_index.agent.openai import OpenAIAgent
from llama_index.core.tools import BaseTool


class ModelKey(BaseModel):
    model: str
    vendor: str
    api_key: str
    base_url: str


def setup(model: str, embeddings_model: str):
    Settings.llm = get_llm(model=model)
    Settings.embed_model = get_embeddings_model(
        embeddings_model=embeddings_model)

    config = Configure.config
    langfuse_callback_handler = LlamaIndexCallbackHandler(
        public_key=config.langfuse.public_key,
        secret_key=config.langfuse.secret_key,
        host=config.langfuse.host
    )
    cost_callback_handler = CostCallbackHandler()
    Settings.callback_manager = CallbackManager(
        [langfuse_callback_handler, cost_callback_handler])


def get_model(model_name: str) -> ModelKey | None:
    with Session(Configure.database.engine) as session:
        model_stmt = select(Model).where(Model.name == model_name)
        db_model = session.exec(model_stmt).first()

        if db_model is None:
            return None

        vendor_name = db_model.vendor
        vendor_stmt = select(Vendor).where(Vendor.name == vendor_name)
        vendor = session.exec(vendor_stmt).first()

        if vendor is None:
            return None

        return ModelKey(model=model_name, vendor=vendor_name, api_key=vendor.api_key, base_url=vendor.base_url)


def get_models(model_names: List[str]) -> Dict[str, ModelKey]:
    with Session(Configure.database.engine) as session:
        model_stmts = select(Model).where(Model.name.in_(model_names))
        db_models = session.exec(model_stmts).all()

        if len(db_models) == 0:
            return {}

        vendor_names = [model.vendor for model in db_models]

        vendor_stmt = select(Vendor).where(Vendor.name.in_(vendor_names))
        vendors = session.exec(vendor_stmt).all()

        if len(vendors) == 0:
            return {}

        vendors = {vendor.name: vendor for vendor in vendors}
        return {model.name: ModelKey(model=model.name, vendor=model.vendor, api_key=vendors[model.vendor].api_key, base_url=vendors[model.vendor].base_url) for model in db_models}


def get_llm(model: str, model_options: Optional[ModelOptions] = None) -> OpenLLM | None:
    engine = Configure.database.engine
    with Session(engine) as session:
        model_stmt = select(Model).where(Model.name == model)
        model = session.exec(model_stmt).first()
        vendor_name = model.vendor
        vendor_stmt = select(Vendor).where(Vendor.name == vendor_name)
        vendor = session.exec(vendor_stmt).first()
        return OpenLLM(
            api_base=vendor.base_url,
            api_key=vendor.api_key,
            model=model.name,
            max_tokens=model_options.get(
                'max_tokens') if model_options else 2048,
            is_chat_model=True,
            is_function_calling_model=True,
            temperature=model_options.get('temperature') if model_options else DEFAULT_TEMPERATURE,)


def get_agent(model: str, thread_key: str, tools: Optional[List[BaseTool]] = [], store_options: Optional[ChatStoreOptions] = None, model_options: Optional[ModelOptions] = None) -> OpenAIAgent:
    llm = get_llm(model=model, model_options=model_options)
    chat_store = Configure.chat_store.chat_store
    memory = ChatMemoryBuffer.from_defaults(llm=llm, chat_store=chat_store, chat_store_key=thread_key,
                                            token_limit=store_options['token_limit'] if store_options else None)
    config = Configure.config
    langfuse_callback_handler = LlamaIndexCallbackHandler(
        public_key=config.langfuse.public_key,
        secret_key=config.langfuse.secret_key,
        host=config.langfuse.host
    )
    cost_callback_handler = CostCallbackHandler()
    return OpenAIAgent(llm=llm, tools=tools, memory=memory, callback_manager=CallbackManager([langfuse_callback_handler, cost_callback_handler]), prefix_messages=[])


def get_embeddings_model(embeddings_model: str) -> BaseEmbedding:
    engine = Configure.database.engine
    with Session(engine) as session:
        model_stmt = select(Model).where(Model.name == embeddings_model)
        model = session.exec(model_stmt).first()

        vendor_name = model.vendor
        vendor_stmt = select(Vendor).where(Vendor.name == vendor_name)
        vendor = session.exec(vendor_stmt).first()
        return OpenAIEmbedding(
            api_base=vendor.base_url,
            api_key=vendor.api_key,
            model=model.name)


def is_picture(filename: str) -> bool:
    return filename.endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp'))


def is_video(filename: str) -> bool:
    return filename.endswith(('.mp4', '.avi', '.mov', '.mkv', '.flv', '.wmv'))


def is_audio(filename: str) -> bool:
    return filename.endswith(('.mp3', '.wav', '.aac', '.flac', '.ogg', '.wma'))


def is_document(filename: str) -> bool:
    return filename.endswith(('.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt'))


def transform_keywords(keyword_index: KeywordTableIndex):
    id_keywords_map = {}
    for keyword, id_set in keyword_index.index_struct.table.items():
        id = id_set.pop()
        if id_keywords_map.get(id) is None:
            id_keywords_map[id] = []
        id_keywords_map[id].append(keyword)

    return id_keywords_map
