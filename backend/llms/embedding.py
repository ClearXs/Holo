import json
from typing import Any, List, Optional, Sequence
import uuid

from pydantic import BaseModel
from sqlalchemy import select
from sqlmodel import Session

from backend.config.configure import Configure
from backend.llms.util import setup, transform_keywords
from backend.server.models import QA, ChunkParams, Document
from llama_index.core import SimpleDirectoryReader, Settings
from llama_index.core.readers.string_iterable import StringIterableReader
from llama_index.core.node_parser import SentenceSplitter, TokenTextSplitter
from llama_index.core.indices.keyword_table import KeywordTableIndex
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.core.schema import TransformComponent, BaseNode
import llama_index.core.prompts.default_prompts as prompts
from llama_index.core.prompts import PromptTemplate
from llama_index.core.schema import Document as Node
from llama_index.core.llms import ChatMessage, LLM

from backend.server.types import Chunk

DEFAULT_CHUNK_SIZE = 1024
DEFAULT_CHUNK_OVERLAP = 100
DEFAULT_SEPARATOR = ""
DEFAULT_SPLITTER = 'sentence'


def embeddings_preview(chunk_params: ChunkParams) -> List[Chunk]:
    (qa_list, nodes) = do_embedding(chunk_params.model_dump(), str(uuid.uuid4()))

    results: List[Chunk] = []
    for (_, node) in enumerate(nodes):
        results.append({
            "id": node.node_id,
            "metadata": node.metadata,
            "document": node.text,
            "keywords": node.metadata.get('keywords')
        })

    return {"chunks": results, "qa_list": qa_list}


def extract_and_save(doc: Document):
    chroma = Configure.vector_store.chroma
    collection_id = str(doc.knowledge_id)
    collection = chroma.get_or_create_collection(
        collection_id)
    vector_store = ChromaVectorStore(chroma_collection=collection)

    doc_id = str(doc.id)

    chunk_params = doc.chunk_params
    try:
        (qa_list, nodes) = do_embedding(chunk_params, doc_id=doc_id)
    except Exception as e:
        with Session(Configure.database.engine) as session:
            stmt = select(Document).where(Document.id == doc.id)
            db_doc = session.exec(stmt).one()[0]
            db_doc.status = 'error'
            db_doc.error_msg = str(e)
            session.add(db_doc)
            session.commit()
        return None

    collection.delete(where={"_doc_id": doc_id})

    vector_store.add(nodes)

    # save qa list
    if qa_list is not None and len(qa_list) > 0:
        db_qa_list = [QA(source='assistant', knowledge_id=doc.knowledge_id, doc_id=doc_id,
                         question=qa['question'], answer=qa['answer']) for qa in qa_list]
        for db_qa in db_qa_list:
            with Session(Configure.database.engine) as session:
                session.add(db_qa)
                session.commit()
                session.refresh(db_qa)

    # update to success
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == doc.id)
        db_doc = session.exec(stmt).one()[0]
        db_doc.status = 'success'
        session.add(db_doc)
        session.commit()


def do_embedding(chunk_params: ChunkParams, doc_id: str):
    model = chunk_params['model']
    embeddings_model = chunk_params['embeddings_model']

    if model is None or embeddings_model is None:
        raise ValueError("model and embeddings_model cannot be None")

    # setup model
    setup(model=model, embeddings_model=embeddings_model)

    chunk_method = chunk_params['chunk_method']

    if chunk_method is None:
        raise ValueError("chunk_method cannot be None")

    nodes: List[Node] = []

    # load documents
    if chunk_method == 'text':
        nodes = text_reader(chunk_params['text'])

    elif chunk_method == 'docs':
        docs = chunk_params.get('docs')
        recognition_docs_prompt = chunk_params.get('recognition_docs_prompt')

        nodes = files_reader(
            Settings.llm, docs, recognition_docs_prompt)
    elif chunk_method == 'pictures':
        pictures = chunk_params.get('pictures')
        recognition_pictures_prompt = chunk_params.get(
            'recognition_pictures_prompt')
        nodes = files_reader(
            Settings.llm, pictures, recognition_pictures_prompt)

    # qa
    qa_list = []
    enable_qa = chunk_params.get(
        'enable_qa', False) if chunk_params else False

    if enable_qa:
        qa_num = chunk_params.get(
            'qa_num', 3) if chunk_params else 3

        qa_text_prompt = chunk_params.get(
            'qa_text_prompt', prompts.DEFAULT_TEXT_QA_PROMPT) if chunk_params else prompts.DEFAULT_TEXT_QA_PROMPT
        qa_list = do_qa_extract(Settings.llm, nodes=nodes,
                                nums=qa_num, prompt=qa_text_prompt)

    # setup chunk params
    chunk_size = chunk_params.get(
        'chunk_size', DEFAULT_CHUNK_SIZE) if chunk_params else DEFAULT_CHUNK_SIZE

    chunk_overlap = chunk_params.get(
        'chunk_overlap', DEFAULT_CHUNK_OVERLAP) if chunk_params else DEFAULT_CHUNK_OVERLAP
    separator = chunk_params.get(
        'separator', DEFAULT_SEPARATOR) if chunk_params else DEFAULT_SEPARATOR

    splitter = chunk_params.get(
        'splitter', DEFAULT_SPLITTER) if chunk_params else DEFAULT_SPLITTER

    if splitter == 'sentence':
        # split
        splitter = SentenceSplitter(chunk_size=chunk_size,
                                    chunk_overlap=chunk_overlap, separator=separator)

    if splitter == 'token':
        splitter = TokenTextSplitter(
            chunk_size=chunk_size, chunk_overlap=chunk_overlap, separator=separator)

    nodes = splitter.get_nodes_from_documents(nodes)
    nodes = Settings.embed_model(nodes)

    keyword_index = do_extract_keywords(chunk_params=chunk_params, nodes=nodes)
    nodes = AppendMetadataTransformComponent(
        doc_id=doc_id, keyword_index=keyword_index)(nodes=nodes)

    return (qa_list, nodes)


def do_extract_keywords(chunk_params: ChunkParams, nodes: List[Node]):
    keyword_prompt = chunk_params.get(
        'keyword_prompt', prompts.DEFAULT_KEYWORD_EXTRACT_TEMPLATE.get_template())
    keyword_index = KeywordTableIndex(
        nodes, llm=Settings.llm,  keyword_extract_template=PromptTemplate(keyword_prompt))
    return keyword_index


def text_reader(text: str):
    return StringIterableReader().load_data(texts=[text])


def files_reader(llm: LLM, files: list[str], prompt: Optional[str] = None) -> List[Node]:
    nodes = SimpleDirectoryReader(
        input_files=files).load_data()

    if prompt is None:
        return nodes

    system = ChatMessage(role="system", content=prompt)
    content = ChatMessage(role="user", content="\n".join(
        [node.text for node in nodes]))

    res = llm.chat(
        messages=[system, content], temperature=0.0, max_tokens=20000)
    content = res.message.content

    return [Node(text=content)]


def do_qa_extract(llm: LLM, nodes: List[Node], nums: int, prompt: str):
    content = "\n".join([node.text for node in nodes])
    system = ChatMessage(
        role="system", content=PromptTemplate(prompt).format(nums=nums))
    content = ChatMessage(role="user", content=content)

    res = llm.chat(
        messages=[system, content], temperature=0.0, max_tokens=20000)
    return json.loads(res.message.content.replace('```', '').replace('json', ''))


class AppendMetadataTransformComponent(TransformComponent, BaseModel):

    doc_id: str
    keyword_index: KeywordTableIndex

    def __call__(self, nodes: Sequence[BaseNode], **kwargs: Any) -> Sequence[BaseNode]:
        node_keyword = transform_keywords(self.keyword_index)
        for node in nodes:
            node.metadata['_doc_id'] = self.doc_id
            node.metadata['_keywords'] = json.dumps(
                node_keyword.get(node.node_id))
        return nodes
