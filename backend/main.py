from dataclasses import asdict
from fastapi import FastAPI
from fastapi.responses import JSONResponse
import uvicorn

import backend.config.configure
from backend.server.knowledge import router as knowledge_router
from backend.server.document import router as document_router
from backend.server.config import router as config_router
from backend.server.chunk import router as chunk_router
from backend.server.llm import router as llm_router
from backend.server.file import router as file_router
from backend.server.mcp import router as mcp_router
from backend.server.retrieval_testing import router as retrieval_testing_router
from backend.server.cost import router as cost_router
from backend.server.v1.thread import router as thread_router
from backend.server.v1.message import router as message_router
from backend.server.qa import router as qa_router
from backend.server.graph import router as graph_router
from backend.server.graph_schema import router as graph_schema_router
from backend.server.episode import router as episode_router
from backend.server.agent import router as agent_router
from backend.server.types import R

app = FastAPI()

app.include_router(document_router)
app.include_router(knowledge_router)
app.include_router(config_router)
app.include_router(chunk_router)
app.include_router(llm_router)
app.include_router(file_router)
app.include_router(mcp_router)
app.include_router(retrieval_testing_router)
app.include_router(cost_router)
app.include_router(thread_router)
app.include_router(message_router)
app.include_router(qa_router)
app.include_router(graph_router)
app.include_router(graph_schema_router)
app.include_router(episode_router)
app.include_router(agent_router)


@app.get("/health")
def health():
    return "ok"


@app.exception_handler(Exception)
def exception_handler(request, exc):
    """
        exception handler
    """
    r = R(code=500, msg=str(exc), data=str(exc))

    return JSONResponse(status_code=500, content=asdict(r))


if __name__ == '__main__':

    uvicorn.run(app, host="0.0.0.0", port=4000, loop='asyncio')
