import json
import pathlib
from datetime import timedelta

import httpx
from timeloop import Timeloop

from configure import Configure

tl = Timeloop()


@tl.job(interval=timedelta(hours=1))
def sync_llm_vendors():
    data_dir = Configure.data_dir

    llm_dir = pathlib.Path(data_dir).joinpath("llm")

    if not llm_dir.exists():
        llm_dir.mkdir()

    model_infos = retrieve_models()

    model_infos_json = json.dumps(model_infos)

    with open(llm_dir.joinpath("model_infos.json"), 'w+') as f:
        f.write(model_infos_json)


def retrieve_models():
    res = httpx.get('https://openrouter.ai/api/frontend/models')
    return res.json()['data']

def startup():
    """
    Start the Timeloop scheduler.
    """
    tl.start(block=False)
