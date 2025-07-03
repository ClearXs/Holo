from datetime import timedelta

import httpx
from sqlalchemy import select
from sqlmodel import Session
from timeloop import Timeloop

from backend.server.models import Model, Vendor
from backend.config.configure import Configure

tl = Timeloop()


@tl.job(interval=timedelta(hours=1))
def sync_llm():
    """
    Sync LLM models and vendors from OpenRouter API.
    """
    sync_llm_vendors()
    sync_llm_models()


def retrieve_models():
    res = httpx.get('https://openrouter.ai/api/frontend/models')
    return res.json()['data']


def sync_llm_vendors():
    with Session(Configure.database.engine) as session:
        query = select(Vendor)
        vendors = session.exec(query).all()
        vendors = [vendor[0] for vendor in vendors]

    data = httpx.get(
        'https://openrouter.ai/api/frontend/models').json()['data']

    # 使用字典存储，键为 name
    vendors_dict = {}

    for item in data:
        author = item['author']
        icon = "default_icon_url"

        if (item['endpoint'] is not None and
            item['endpoint']['provider_info'] is not None and
                item['endpoint']['provider_info']['icon'] is not None):
            icon = item['endpoint']['provider_info']['icon']['url']

        if author not in vendors_dict:
            vendors_dict[author] = {"name": author,
                                    "icon": icon}

    add_vendors = []

    for vendor in vendors:
        if vendor.name not in vendors_dict:
            add_vendors.append(vendors_dict.get(vendor.name))

    with Session(Configure.database.engine) as session:
        for vendor in add_vendors:
            new_vendor = Vendor(name=vendor['name'],
                                icon=vendor['icon'])
            session.add(new_vendor)
        session.commit()


def sync_llm_models():

    with Session(Configure.database.engine) as session:
        query = select(Vendor)
        vendors = session.exec(query).all()
        vendors = [vendor[0] for vendor in vendors]

    with Session(Configure.database.engine) as session:
        query = select(Model)
        db_models = session.exec(query).all()
        db_models = [model[0] for model in db_models]

    uni_models = httpx.get(
        'https://api.uniapi.ai/api/available_model').json()['data']
    router_models = httpx.get(
        'https://openrouter.ai/api/v1/models').json()['data']

    router_models_dict = {model['id'].split(
        '/')[1]: model for model in router_models}

    models = []

    add_models = []
    for model in db_models:
        if model.name not in uni_models:
            add_models.append(model)

    for model in add_models:
        name = model['model']

        # find vendor
        maybe_vendor = name.split('-')[0]

        # 查找匹配的供应商
        matching_vendor = None
        for vendor in vendors:
            # 不区分大小写进行匹配
            if vendor["name"].lower() == maybe_vendor.lower():
                matching_vendor = vendor['name']
                break

        router_model = router_models_dict.get(name)

        if router_model is not None:
            description = router_model['description']
            created = router_model['created']
            if matching_vendor is None:
                matching_vendor = router_model['id'].split('/')[0]

        models.append({
            "name": name,
            "description": description,
            "vendor": matching_vendor,
            "created": created,
        })

    with Session(Configure.database.engine) as session:
        for model in add_models:
            new_model = Model(name=model['name'],
                              description=model['description'],
                              vendor=model['vendor'],
                              created=model['created'])
            session.add(new_model)
        session.commit()


def startup():
    """
    Start the Timeloop scheduler.
    """
    tl.start(block=False)
