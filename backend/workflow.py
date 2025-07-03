from typing import Optional
from backend.agent.planner import PlannerAgent, ProficientDomain
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.util.printer import CommandPrinter, Printer


async def run_workflow(goal: str, domain: ProficientDomain, printer: Optional[Printer] = CommandPrinter):
    """Run a workflow with the given goal and domain."""

    llm = LLM(model=Configure.config.llm.model,
              base_url=Configure.config.llm.base_url,
              api_key=Configure.config.llm.api_key,
              printer=printer)

    agent = PlannerAgent(llm=llm, domain=domain,
                         printer=printer)

    try:
        await agent.process(goal)
    except Exception as e:
        printer.error(f"Workflow failed: {e}")
