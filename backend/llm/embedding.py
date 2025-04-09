import json
import pathlib
from typing import Any, List,  Sequence

from backend.configure import Configure
from backend.llm.util import setup, transform_keywords
from backend.models import ChunkParams, Document
from llama_index.core import SimpleDirectoryReader,  Settings
from llama_index.core.node_parser import SentenceSplitter, TokenTextSplitter
from llama_index.core.indices.keyword_table import KeywordTableIndex
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.core.schema import TransformComponent, BaseNode

from backend.server.types import Chunk

DEFAULT_CHUNK_SIZE = 1024
DEFAULT_CHUNK_OVERLAP = 100
DEFAULT_SEPARATOR = ""
DEFAULT_SPLITTER = 'sentence'


class Embedding:

    doc: Document

    def __init__(self, doc: Document):
        self.doc = doc

    async def preview(self, chunk_params: ChunkParams) -> List[Chunk]:
        setup(chunk_params['model'], chunk_params['embeddings_model'])

        # load docs
        nodes = self.load_file()
        chunk_params = json.loads(self.doc.chunk_params)

        chunk_size = DEFAULT_CHUNK_SIZE
        if chunk_params is not None and chunk_params['chunk_size'] is not None:
            chunk_size = chunk_params.get('chunk_size')

        chunk_overlap = DEFAULT_CHUNK_OVERLAP
        if chunk_params is not None and chunk_params['chunk_overlap'] is not None:
            chunk_overlap = chunk_params['chunk_overlap']

        separator = DEFAULT_SEPARATOR
        if chunk_params is not None and chunk_params['separator'] is not None:
            separator = chunk_params['separator']

        splitter = DEFAULT_SPLITTER
        if chunk_params is not None and chunk_params['splitter'] is not None:
            splitter = chunk_params['splitter']

        if splitter == 'sentence':
            # split
            splitter = SentenceSplitter(chunk_size=chunk_size,
                                        chunk_overlap=chunk_overlap, separator=separator)
        if splitter == 'token':
            splitter = TokenTextSplitter(
                chunk_size=chunk_size, chunk_overlap=chunk_overlap, separator=separator)

        nodes = splitter.get_nodes_from_documents(nodes)
        nodes = Settings.embed_model(nodes)
        nodes = AppendMetadataTransformComponent(self.doc)(nodes=nodes)

        keyword_index = KeywordTableIndex(nodes, llm=Settings.llm)
        keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath('keyword')

        keyword_index.storage_context.persist(persist_dir=str(keyword_dir))
        keywords_map = transform_keywords(keyword_index)

        results: List[Chunk] = []
        for (i, node) in enumerate(nodes):
            results.append({
                "id": node.node_id,
                "metadata": nodes['metadatas'],
                "document": nodes['documents'],
                "keywords": keywords_map.get(id)
            })

        return results

    async def extract_and_save(self):
        # load source -> chunk -> vector_store index and keyword index
        setup()

        # load docs
        nodes = self.load_file()
        chunk_params = json.loads(self.doc.chunk_params)

        chunk_size = DEFAULT_CHUNK_SIZE
        if chunk_params is not None and chunk_params['chunk_size'] is not None:
            chunk_size = chunk_params.get('chunk_size')

        chunk_overlap = DEFAULT_CHUNK_OVERLAP
        if chunk_params is not None and chunk_params['chunk_overlap'] is not None:
            chunk_overlap = chunk_params['chunk_overlap']

        separator = DEFAULT_SEPARATOR
        if chunk_params is not None and chunk_params['separator'] is not None:
            separator = chunk_params['separator']

        # split
        splitter = SentenceSplitter(chunk_size=chunk_size,
                                    chunk_overlap=chunk_overlap, separator=separator)
        nodes = splitter.get_nodes_from_documents(nodes)
        nodes = Settings.embed_model(nodes)
        nodes = AppendMetadataTransformComponent(self.doc)(nodes=nodes)

        # vector store

        chroma = Configure.vector_store.chroma

        collection_id = str(self.doc.knowledge_id)
        collection = chroma.get_or_create_collection(
            collection_id)
        vector_store = ChromaVectorStore(chroma_collection=collection)
        vector_store.add(nodes)

        # keyword store
        index = KeywordTableIndex(nodes, llm=Settings.llm)
        keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath('keyword')
        index.storage_context.persist(persist_dir=str(keyword_dir))

    def load_file(self):
        filepath = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath(self.doc.name)
        return SimpleDirectoryReader(input_files=[filepath]).load_data()


class AppendMetadataTransformComponent(TransformComponent):
    doc: Document

    def __init__(self, doc: Document):
        self.doc = doc

        def __call__(self, nodes: Sequence[BaseNode], **kwargs: Any) -> Sequence[BaseNode]:
            for node in nodes:
                node.metadata['doc_id'] = self.doc.id
            return nodes
