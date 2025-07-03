from typing import Dict

from backend.config.configure import Configure

project_path = Configure.get_project_path()
PROMPT_DIR = project_path / 'chatbi' / 'alphasql' / 'prompt'

PROMPT_DICT = {}

for prompt_file in PROMPT_DIR.glob("*.txt"):
    with open(prompt_file, "r") as f:
        PROMPT_DICT[prompt_file.stem] = f.read()


def get_prompt(prompt_name: str, prompt_args: Dict[str, str]) -> str:
    prompt = PROMPT_DICT[prompt_name]
    return prompt.format(**prompt_args)
