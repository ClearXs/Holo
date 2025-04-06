from fastapi import FastAPI
import uvicorn

from backend.configure import init_configure
from backend.server.knowledge import router as knowledge_router
from backend.server.document import router as document_router
from backend.server.config import router as config_router
from backend.server.chunk import router as chunk_router
from backend.server.llm import router as llm_router
from backend.server.types import R

app = FastAPI()

app.include_router(document_router)
app.include_router(knowledge_router)
app.include_router(config_router)
app.include_router(chunk_router)
app.include_router(llm_router)


@app.get("/health")
def health():
    return "ok"


@app.exception_handler(Exception)
def exception_handler(request, exc):
    """
        exception handler
    """
    return R(code=500, msg=str(exc), data=str(exc))


if __name__ == '__main__':
    init_configure()

    uvicorn.run(app, host="0.0.0.0", port=4000)
