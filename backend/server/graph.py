from typing import List
import uuid
from fastapi import APIRouter, Request
from sqlmodel import Session, select

from backend.configure import Configure
from backend.models import Episode
from backend.see import create_event_source_generator
from backend.server.types import R
from backend.llm.graphify import Graphify, get_client

from graphiti_core.search.search_config import SearchConfig

router = APIRouter(prefix="/graph", tags=["graph"])


@router.post('/process')
def process(request: Request, episode_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(Episode.id == uuid.UUID(episode_id))
        episode = session.exec(stmt).one()
        if episode is None:
            return R(code=404, msg="Episode not found", data=False)

        graphify = Graphify(episode=episode)
    return create_event_source_generator(request=request, gen=graphify.do_graph_gen())


@router.get('/search')
async def search(knowledge_ids: List[str], query: str, config: SearchConfig = SearchConfig(limit=3)):

    model = Configure.config.model
    embeddings_model = Configure.config.embeddings_model
    rerank_model = Configure.config.rerank_model

    client = get_client(
        model_name=model, embeddings_model_name=embeddings_model, rerank_model_name=rerank_model)

    results = await client._search(query=query, group_ids=knowledge_ids, config=config)
    return R(data=results, code=200, msg="success")


@router.get('/graph')
async def graph(knowledge_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(Episode.id.in_(
            [uuid.UUID(kid) for kid in knowledge_ids]))
        episodes = session.exec(stmt).all()
        if not episodes:
            return R(code=404, msg="No episodes found", data=[])

        model = Configure.config.model
        embeddings_model = Configure.config.embeddings_model
        rerank_model = Configure.config.rerank_model

        client = get_client(
            model_name=model, embeddings_model_name=embeddings_model, rerank_model_name=rerank_model)

        results = await client.get_nodes_and_edges_by_episode(
            episode_uuids=[ep.id for ep in episodes])
        return R(code=200, msg="success", data=results)
