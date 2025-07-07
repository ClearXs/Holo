from dataclasses import asdict, dataclass, field
from typing import Any, Dict, Literal, Optional
from dacite import from_dict
import os
import pathlib
import toml

root = os.path.dirname(os.path.abspath(__file__))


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
    concise_for_content: str


@dataclass
class LLM:
    model: str
    base_url: str
    api_key: str


@dataclass
class Agent:

    @dataclass
    class Runtime:
        retry: int = 2
        parallel_nums = 3

    runtime: Runtime = field(default_factory=Runtime)


@dataclass
class Searxng:
    base_url: str = "http://localhost:8888"

    def to_dict(self) -> Dict[str, Any]:
        from dataclasses import asdict

        return asdict(self)


@dataclass
class Browser:
    type: Literal["chromium", "firefox"] = "chromium"
    headless: bool = True
    stealth_mode: bool = True
    executable_path: Optional[str] = None
    user_agent: Optional[str] = None
    lang: Optional[str] = None


@dataclass
class NL2SQL:
    max_rollout_steps: int = 1
    exploration_constant: float = 1.4
    final_sql_execution_repeat = 2
    mcts_sql_validation_max_tries = 2
    llm: LLM = field(default_factory=LLM(model="", base_url="", api_key=""))


@dataclass
class Config:
    # default model
    model: str
    embeddings_model: str
    rerank_model: str
    llm: LLM
    langfuse: Langfuse
    database: Database
    vector_store: VectorStore
    neo4j: Neo4j
    prompts: Prompts

    data_dir: str = "./data"
    log_dir: str = './log'
    nltosql: NL2SQL = field(default_factory=NL2SQL)
    searxng: Searxng = field(default_factory=Searxng)
    browser: Browser = field(default_factory=Browser(
        type="chromium", headless=True))
    agent: Agent = field(default_factory=Agent)


def read_config() -> Config:
    config_path = pathlib.Path(root).parent / 'config.toml'

    with open(config_path) as f:
        data = toml.load(f)

    return from_dict(data_class=Config, data=data)


def write_config(config: Config):
    config_path = pathlib.Path(root).parent / 'config.toml'

    config_dict = asdict(config)

    with open(config_path, 'w') as f:
        toml.dump(config_dict, f)
