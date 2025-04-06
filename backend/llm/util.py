from backend.configure import Configure
from llama_index.embeddings.siliconflow import SiliconFlowEmbedding
from langfuse.llama_index import LlamaIndexCallbackHandler
from llama_index.core import Settings
from llama_index.llms.openllm import OpenLLM
from llama_index.core.callbacks import CallbackManager


def setup():
    config = Configure.config

    Settings.llm = OpenLLM(
        api_base=config.llm.url,
        api_key=config.llm.api_key,
        model=config.llm.model,
        max_tokens=2048,
        is_chat_model=True,
        is_function_calling_model=True)

    Settings.embed_model = SiliconFlowEmbedding(api_key=config.embedding.api_key,
                                                model=config.embedding.model)

    langfuse_callback_handler = LlamaIndexCallbackHandler(
        public_key="pk-lf-8379c704-0d5e-4eb0-bf27-1ba233ee4be2",
        secret_key="sk-lf-9f3f7c33-b369-4308-8984-0d23457a52d9",
        host="https://cloud.langfuse.com"
    )
    Settings.callback_manager = CallbackManager([langfuse_callback_handler])


def is_picture(filename: str) -> bool:
    return filename.endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp'))


def is_video(filename: str) -> bool:
    return filename.endswith(('.mp4', '.avi', '.mov', '.mkv', '.flv', '.wmv'))


def is_audio(filename: str) -> bool:
    return filename.endswith(('.mp3', '.wav', '.aac', '.flac', '.ogg', '.wma'))
