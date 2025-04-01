
from fastapi import FastAPI
from fastapi.responses import JSONResponse
import uvicorn

from backend.configure import init_configure
from backend.server.knowledge import router as knowledge_router
from backend.server.document import router as document_router
from backend.server.config import router as config_router
from backend.server.chunk import router as chunk_router

app = FastAPI()

app.include_router(document_router)
app.include_router(knowledge_router)
app.include_router(config_router)
app.include_router(chunk_router)


@app.get("/health")
def health():
    return "ok"


@app.exception_handler(Exception)
def exception_handler(request, exc):
    """
        exception handler
    """
    return JSONResponse(
        status_code=500,
        content=str(exc)
    )


if __name__ == '__main__':
    init_configure()

    uvicorn.run(app, host="0.0.0.0", port=4000)
