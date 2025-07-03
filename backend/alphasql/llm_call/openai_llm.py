from typing import List
from backend.llms.types import Message

from backend.llms.llm import LLM


def call_openai(prompt: str,
                model: str,
                temperature: float = 0.0,
                top_p: float = 1.0,
                n: int = 1,
                max_tokens: int = 512,
                base_url: str = None,
                api_key: str = None) -> List[str]:
    llm = LLM(model=model, api_key=api_key, base_url=base_url)

    (contents, _, _) = llm.chat(
        messages=[Message.human(prompt)],
        tools=[],
        stream=False,
        **{
            "temperature": temperature,
            "top_p": top_p,
            "n": n,
            "max_tokens": max_tokens}
    )

    return contents
