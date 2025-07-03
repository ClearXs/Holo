from typing import List, Optional
import uuid
from fastapi import APIRouter, BackgroundTasks, Request
from sqlmodel import Session, select

from backend.config.configure import Configure
from backend.server.models import Episode
from backend.server.types import R
from backend.llms.graphify import Graphify, get_client

from graphiti_core.search.search_config import SearchConfig
from graphiti_core.search.search_config_recipes import NODE_HYBRID_SEARCH_RRF

router = APIRouter(prefix="/graph", tags=["graph"])


@router.get('/process')
async def process(request: Request, episode_id: str, background_tasks: BackgroundTasks):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(Episode.id == uuid.UUID(episode_id))
        episode = session.exec(stmt).one()
        if episode is None:
            return R(code=404, msg="Episode not found", data=False)

        graphify = Graphify(episode=episode)

    background_tasks.add_task(graphify.do_graph)
    return R(code=200, msg="Graph processing started", data=True)


@router.post('/search')
async def search(query: str, knowledge_ids: List[str], config: Optional[SearchConfig] = None):

    model = Configure.config.model
    embeddings_model = Configure.config.embeddings_model
    rerank_model = Configure.config.rerank_model

    if config is None:
        config = NODE_HYBRID_SEARCH_RRF.model_copy(deep=True)
        config.limit = 3

    client = get_client(
        model_name=model, embeddings_model_name=embeddings_model, rerank_model_name=rerank_model)

    results = await client._search(query=query, group_ids=knowledge_ids, config=config)
    return R(data=results, code=200, msg="success")


@router.post('/graph')
async def graph(knowledge_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(Episode.knowledge_id.in_(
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
            episode_uuids=[ep.graphiti_episode_uuid for ep in episodes if ep.graphiti_episode_uuid is not None])
        return R(code=200, msg="success", data=results)
