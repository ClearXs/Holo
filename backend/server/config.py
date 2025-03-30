

from fastapi import APIRouter
from backend.config import Config, write_config
from backend.configure import Configure
from backend.server.types import R

router = APIRouter(prefix="/config", tags=["config"])


@router.get('/read', response_model=R[Config])
def read():
    return R(code=200, msg="ok", data=Configure.config)


@router.get('/write', response_model=R[Config])
def write(config: Config):
    write_config(config)
    Configure.reload()
    return R(code=200, msg="ok", data=Configure.config)
