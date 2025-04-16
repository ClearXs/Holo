

from backend.configure import Configure, init_configure
from backend.llm.util import setup
from llama_index.core import Settings


def test_on_start_event():
            init_configure()

            setup(model='gpt-4o', embeddings_model='text-embedding-ada-002')

            r = Settings.llm.chat('Hello world')

            print(r)