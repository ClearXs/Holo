import threading
from typing import Optional
import uuid
from fastapi import APIRouter, Request

from backend.agent.planner import PlannerAgent, ProficientDomain
from backend.agent.types import Task
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.llms.util import get_model_key
from backend.util import logger
from backend.util.printer import CLIPrinter, FusionPrinter, Printer, StreamPrinter
from backend.util.see import create_event_source_generator


router = APIRouter(prefix="/agent", tags=["agent"])


@router.get('/chat')
async def chat(request: Request,
               domain: str,
               prompt: str,
               thread_key: Optional[str] = None):

    specify_domain = ProficientDomain.from_literal(domain)

    if thread_key is None:
        thread_key = str(uuid.uuid1())

    model = Configure.config.model
    model_key = get_model_key(model)

    llm = LLM(model=model, base_url=model_key.base_url,
              api_key=model_key.api_key)

    stream_printer = StreamPrinter()
    command_printer = CLIPrinter()
    printer = FusionPrinter(printers=[stream_printer, command_printer])

    agent = PlannerAgent(llm=llm, domain=specify_domain)

    def start_process_agent(agent: PlannerAgent, prompt: str, printer: Printer):
        import asyncio
        try:
            asyncio.run(agent.process(
                task=Task(id=thread_key, goal=prompt), printer=printer))
        except Exception as e:
            logger.exception(e)
            printer.error(f"encounter fatal error {str(e)}")
            stream_printer.accomplish()

    gen = stream_printer.gen()

    threading.Thread(target=start_process_agent,
                     args=(agent, prompt, printer)).start()

    return create_event_source_generator(request, gen)
