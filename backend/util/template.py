from typing import Dict
from jinja2 import Template


def parse(template: str, variables: Dict[str, str]):

    tpl = Template(template)

    return tpl.render(**variables)
