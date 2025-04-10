import json
import pathlib
from typing import List
import uuid

from fastapi import APIRouter
from sqlmodel import Session, select

from backend.models import Model, ModelPublic, Vendor, VendorPublic
from backend.server.types import R
from backend.configure import Configure
from backend.llm.models_sync import retrieve_models, sync_llm_vendors
import llama_index.core.prompts.default_prompts as prompts

router = APIRouter(prefix="/llm", tags=["llm"])


@router.get("/available_models", response_model=R[dict])
def get_available_models():
    data_dir = Configure.data_dir
    llm_dir = pathlib.Path(data_dir).joinpath("llm")

    if not llm_dir.exists():
        llm_dir.mkdir()

    model_infos = None
    try:
        with open(llm_dir.joinpath("model_infos.json"), 'r') as f:
            model_infos_json_string = f.read()

            model_infos = json.loads(model_infos_json_string)
    except FileNotFoundError:
        print("No model_infos.json file")

    if model_infos is None:
        model_infos = retrieve_models()

    return R(code=200, data=model_infos, msg="success")


@router.get('/vendors', response_model=R[List[VendorPublic]])
def vendors():
    with Session(Configure.database.engine) as session:
        query = select(Vendor)
        vendors = session.exec(query).all()
    return R(code=200, msg="", data=vendors)


@router.put('/update_vendor', response_model=R[bool])
def update_vendor(vendor: VendorPublic):
    with Session(Configure.database.engine) as session:
        stmt = select(Vendor).where(Vendor.id == uuid.UUID(vendor.id))
        db_vendor = session.exec(stmt).first()
        db_vendor.base_url = vendor.base_url
        db_vendor.api_key = vendor.api_key
        session.add(db_vendor)
        session.commit()
        session.refresh(db_vendor)
    return R(code=200, msg="", data=True)


@router.get('/models', response_model=R[List[ModelPublic]])
def models():
    with Session(Configure.database.engine) as session:
        query = select(Model)
        models = session.exec(query).all()
    return R(code=200, msg="", data=models)


@router.put('/update_model_tags', response_model=R[bool])
def update_model_tags(id: str, tags: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Model).where(Model.id == uuid.UUID(id))
        db_model = session.exec(stmt).first()
        db_model.tags = tags
        session.add(db_model)
        session.commit()
        session.refresh(db_model)
    return R(code=200, msg="", data=True)


@router.put('/update_model_vendor', response_model=R[bool])
def update_model_vender(id: str, vendor: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Model).where(Model.id == uuid.UUID(id))
        db_model = session.exec(stmt).first()
        db_model.vendor = vendor
        session.add(db_model)
        session.commit()
        session.refresh(db_model)
    return R(code=200, msg="", data=True)


@router.get("/sync_models", response_model=R[bool])
def sync_models():
    sync_llm_vendors()
    return R(code=200, data=True, msg="success")


@router.get('/prompts', response_model=R[dict])
def get_prompts():
    keyword_extract_prompt = prompts.DEFAULT_KEYWORD_EXTRACT_TEMPLATE.get_template()
    default_prompts = {"keyword_extract_prompt": keyword_extract_prompt}
    return R(code=200, msg="", data=default_prompts)
