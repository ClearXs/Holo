from typing import Any, Dict, List, Literal, Optional, TypedDict
import uuid
from pydantic import BaseModel
from sqlmodel import JSON, Column, Enum,  Field, SQLModel
from backend.util.util import generate_datetime_now
from llama_index.core.vector_stores.types import VectorStoreQueryMode, MetadataFilters
from llama_index.core.callbacks.schema import CBEventType

chunk_method_type = Literal['picture', 'media', 'docs', 'text']

splitter_type = Literal['sentence', 'token']

qa_source = Literal['human', 'assistant']

EpisodeMethod = Literal['text', 'message', 'json']


class VectorQuery(BaseModel):
    sub_ques_nums: Optional[int] = 3
    query_embedding: Optional[List[float]] = None
    similarity_top_k: int = 1
    doc_ids: Optional[List[str]] = None
    node_ids: Optional[List[str]] = None
    query_str: Optional[str] = None
    output_fields: Optional[List[str]] = None
    embedding_field: Optional[str] = None

    mode: VectorStoreQueryMode = VectorStoreQueryMode.DEFAULT

    # NOTE: only for hybrid search (0 for bm25, 1 for vector search)
    alpha: Optional[float] = None

    # metadata filters
    filters: Optional[MetadataFilters] = None

    # only for mmr
    mmr_threshold: Optional[float] = None

    # NOTE: currently only used by postgres hybrid search
    sparse_top_k: Optional[int] = None
    # NOTE: return top k results from hybrid search. similarity_top_k is used for dense search top k
    hybrid_top_k: Optional[int] = None


class ChunkParams(BaseModel):
    chunk_size: int
    chunk_overlap: int
    splitter: splitter_type
    separator: Optional[str] = None
    chunk_method: chunk_method_type
    model: str
    embeddings_model: str
    keyword_prompt: Optional[str] = None

    # chunk_method = text
    text: Optional[str] = None

    # chunk_method = docs
    docs: Optional[List[str]] = None
    recognition_docs_prompt: Optional[str] = None

    # chunk_method = picture
    pictures: Optional[List[str]] = None
    recognition_picture_prompt: Optional[str] = None

    # chunk_method = media
    medias: Optional[List[str]] = None
    recognition_audio_prompt: Optional[str] = None

    # qa
    enable_qa: Optional[bool] = None
    qa_num: Optional[int] = None
    qa_text_prompt: Optional[str] = None


class EpisodeParams(BaseModel):
    method: EpisodeMethod
    # when method = text or message
    text: Optional[str] = None
    # when method = json
    json: Optional[str] = None
    schema_id: Optional[str] = None
    model: str
    embeddings_model: str
    rerank_model: Optional[str] = None


class KnowledgeSettings(BaseModel):
    chunk_size: int
    chunk_overlap: int
    splitter: splitter_type
    separator: Optional[str] = None
    model: str
    embeddings_model: str
    rerank_model: str


class KnowledgeBase(SQLModel):
    key: str = Field(nullable=False)
    name: str = Field(nullable=False)
    description: str = Field(nullable=True)
    category: str = Field(nullable=False, default='default')
    settings: KnowledgeSettings | None = Field(
        default=None, sa_column=Column(JSON))
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class Knowledge(KnowledgeBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class KnowledgePublic(KnowledgeBase):
    id: str


class DocumentBase(SQLModel):
    name: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    knowledge_id: uuid.UUID = Field(foreign_key="knowledge.id")
    chunk_params: ChunkParams | None = Field(
        default=None, sa_column=Column(JSON))
    status: str = Field(default='pending')
    error_msg: str = Field(nullable=True)
    create_by: str = Field(nullable=True)


class Document(DocumentBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class DocumentAddPublic(TypedDict):
    name: str
    knowledge_id: str
    chunk_params: ChunkParams


class DocumentUpdatePublic(TypedDict):
    id: str
    name: str
    knowledge_id: str
    status: Optional[str] = None


class DocumentPublic(DocumentBase):
    id: str


class VendorBase(SQLModel):
    name: str = Field(nullable=False)
    icon: str = Field(nullable=True)
    base_url: str = Field(nullable=True)
    api_key: str = Field(nullable=True)


class Vendor(VendorBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class VendorPublic(VendorBase):
    id: str
    name: str
    icon: Optional[str] = None
    base_url: Optional[str] = None
    api_key: Optional[str] = None


class VendorAdd(BaseModel):
    name: str
    icon: Optional[str] = None
    base_url: Optional[str] = None
    api_key: Optional[str] = None


class ModelBase(SQLModel):
    name: str = Field(nullable=False)
    description: str = Field(nullable=True)
    vendor: str = Field(nullable=True)
    created: int = Field(nullable=True)
    tags: List[str] | None = Field(default=None, sa_column=Column(JSON))


class Model(ModelBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class ModelAddPublic(BaseModel):
    name: str
    description: Optional[str] = None
    vendor: Optional[str] = None
    tags: List[str] | None = None


class ModelPublic(ModelBase):
    id: str


class MCPArgument(TypedDict):
    command: str
    args: List[str]


class MCPBase(SQLModel):
    name: str = Field(nullable=False)
    icon: str = Field(nullable=False)
    description: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    server: MCPArgument | None = Field(
        default=None, sa_column=Column(JSON))
    create_by: str = Field(nullable=True)


class MCP(MCPBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class MCPPublic(MCPBase):
    id: str


class RetrievalTestingBase(SQLModel):
    knowledge_id: uuid.UUID = Field(foreign_key="knowledge.id")
    query: VectorQuery | None = Field(default=None, sa_column=Column(JSON))
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class RetrievalTesting(RetrievalTestingBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class CostBase(SQLModel):
    event_type: CBEventType = Field(sa_type=Enum(CBEventType))
    payload: Dict[str, Any] | None = Field(
        default=None, sa_column=Column(JSON))
    token: int | None = Field(nullable=True)
    event_id: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class Cost(CostBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)

# 扩展 ThreadBase 类


class ThreadBase(SQLModel):
    title: str = Field(nullable=True)
    last_message_at: int = Field(nullable=True)
    thread_metadata: Dict[str, Any] | None = Field(
        default=None, sa_column=Column(JSON))
    created_at: int = Field(
        nullable=True, default_factory=generate_datetime_now)
    is_archived: bool = Field(default=False)
    create_by: str = Field(nullable=True)


# 定义数据库表模型
class Thread(ThreadBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


# 用于 API 响应的公共模型
class ThreadPublic(ThreadBase):
    id: str


class DataChatStoreBase(SQLModel):
    __tablename__ = "data_chatstore"
    key: str = Field(nullable=False)
    value: Optional[List[Dict[str, Any]]] = Field(
        default=None, sa_column=Column(JSON)
    )
    create_by: str = Field(nullable=True)


class DataChatStore(DataChatStoreBase, table=True):
    id: int = Field(primary_key=True)


class QABase(SQLModel):
    question: str = Field(nullable=False)
    answer: str = Field(nullable=False)
    knowledge_id: uuid.UUID = Field(foreign_key="knowledge.id")
    doc_id: uuid.UUID | None = Field(nullable=True, foreign_key="document.id")
    source: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class QA(QABase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class QAPublic(QABase):
    id: str
    knowledge_id: str
    source: qa_source
    create_at: int
    question: str
    answer: str


class QAUpdate(TypedDict):
    id: str
    question: str
    answer: str


class EntityColumnSchema(BaseModel):
    name: str
    column_type: str
    is_required: Optional[bool] = None
    default_value: str = None
    description: str = None


class GraphSchemaBase(SQLModel):
    __tablename__ = "graph_schema"
    graph_schema: Optional[Dict[str, Any]] = Field(
        default=None, sa_column=Column(JSON)
    )
    knowledge_id: uuid.UUID = Field(foreign_key="knowledge.id")
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class GraphSchema(GraphSchemaBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class GraphSchemaUpdate(TypedDict):
    id: uuid.UUID
    graph_schema: Optional[Dict[str, Any]] = None


class DirectoryBase(SQLModel):
    name: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class Directory(DirectoryBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class DirectoryPublic(DirectoryBase):
    id: str


class EpisodeBase(SQLModel):
    name: str = Field(nullable=False)
    knowledge_id: uuid.UUID = Field(foreign_key="knowledge.id")
    params: EpisodeParams | None = Field(
        default=None, sa_column=Column(JSON))
    description: str = Field(nullable=True)
    status: str = Field(default='pending')
    err_message: str = Field(nullable=True)
    graphiti_episode_uuid: str = Field(nullable=True)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)


class Episode(EpisodeBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class EpisodeUpdate(TypedDict):
    id: uuid.UUID
    name: str
    params: EpisodeParams | None = None
    description: str | None = None


class Memo(SQLModel):
    name: str = Field(nullable=True)
    content: str = Field(nullable=True)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    create_by: str = Field(nullable=True)
