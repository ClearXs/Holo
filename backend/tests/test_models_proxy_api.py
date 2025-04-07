

import json
import httpx
from sqlmodel import Session

from backend.config import read_config
from backend.data.database import Database
from backend.models import Model, Vendor


def test_open_router_api():
    res = httpx.get('https://openrouter.ai/api/frontend/models')
    # 使用字典存储，键为 name
    vendors_dict = {}
    data = res.json()['data']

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

    # 将字典值转换为列表
    unique_vendors = list(vendors_dict.values())
    with open('vendors.json', 'w') as f:
        json.dump(unique_vendors, f, indent=4)


def test_model_router_api():
    uni_models = httpx.get(
        'https://api.uniapi.ai/api/available_model').json()['data']
    router_models = httpx.get(
        'https://openrouter.ai/api/v1/models').json()['data']

    with open('vendors.json', 'r') as f:
        vendors: list[dict] = json.load(f)

    router_models_dict = {model['id'].split(
        '/')[1]: model for model in router_models}

    models = []

    for model in uni_models:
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

    with open('models.json', 'w+') as f:
        json.dump(models, f, indent=4)


def test_save_to_db():

    config = read_config()
    database = Database()
    database.setup(config)

    engine = database.engine

    with open('vendors.json', 'r') as f:
        vendors = json.load(f)

    db_vendors = []

    for vendor in vendors:
        db_vendors.append(Vendor(name=vendor['name'],
                                 icon=vendor['icon']))

    with Session(engine) as session:
        session.add_all(db_vendors)
        session.commit()

    # with open('models.json', 'r') as f:
    #     models = json.load(f)
    # db_models = []
    # for model in models:
    #     db_models.append(Model(name=model['name'],
    #                            description=model['description'],
    #                            vendor=model['vendor'],
    #                            created=model['created']))
    # with Session(engine) as session:
    #     session.add_all(db_models)
    #     session.commit()
