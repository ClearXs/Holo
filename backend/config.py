
from dataclasses import asdict, dataclass
from typing import Literal, Optional
from dacite import from_dict
import os
import pathlib
import toml


root = os.path.dirname(os.path.abspath(__file__))

DEFAULT_CONFIG = """
[database]
url=""
username=""
password=""

[llm]
url=""
api_key=""

[vector-store]
"""


@dataclass
class Database:
    database: str
    db_type: Literal['sqlite', 'postgresql'] = 'postgresql'
    host: Optional[str] = None
    port: Optional[int] = None
    username: Optional[str] = None
    password: Optional[str] = None


@dataclass
class VectorStore:
    host: str
    port: Optional[int] = None


@dataclass
class Neo4j:
    url: str
    username: str
    password: str


@dataclass
class Langfuse:
    public_key: str
    secret_key: str
    host: str


@dataclass
class Prompts:
    keyword_extract_prompt: str
    rewrite_query_prompt: str
    recognition_docs_prompt: str
    recognition_picture_prompt: str
    recognition_audio_prompt: str
    qa_text_prompt: str
    extraction_json_schema_prompt: str
    json_schema_to_json_prompt: str
    document_summary_prompt: str


@dataclass
class Config:
    data_dir: str
    model: str
    embeddings_model: str
    rerank_model: str
    langfuse: Langfuse
    database: Database
    vector_store: VectorStore
    neo4j: Neo4j
    prompts: Prompts


def read_config() -> Config:
    config_path = pathlib.Path(root).joinpath("config.toml")

    with open(config_path) as f:
        if f is not None:
            data = toml.load(f)
        else:
            data = toml.loads(DEFAULT_CONFIG)

    return from_dict(data_class=Config, data=data)


def write_config(config: Config):
    config_path = pathlib.Path(root).joinpath("config.toml")

    config_dict = asdict(config)

    with open(config_path, 'w') as f:
        toml.dump(config_dict, f)
