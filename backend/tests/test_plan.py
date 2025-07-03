
import threading
import time
from backend.agent.types import AsyncPlan, TaskResult, TaskStep
import pytest

task1 = TaskStep(
    id="data_extract_001",
    agent="DataExtractor",
    deps=[],
    task="从数据库提取产品数据",
    retry=2
)

task2 = TaskStep(
    id="data_extract_002",
    agent="DataExtractor",
    deps=[],
    task="从数据库提取销售数据",
    retry=2
)
task3 = TaskStep(
    id="data_clean_001",
    agent="DataCleaner",
    deps=["data_extract_001"],
    task="清洗和预处理销售数据",
    retry=2
)

additional_task = TaskStep(
    id="analysis_001",
    agent="DataAnalyst",
    deps=["data_clean_001"],
    task="执行销售趋势分析",
    retry=2
)

example_tasks = [
    task1, task2, task3
]


def test_correct_complete():
    plan = AsyncPlan(id="1", goal="", tasks=example_tasks, )

    assert plan.has_next() == True

    tasks = plan.next()

    assert len(tasks) == 2
    assert tasks[0].id == "data_extract_001"
    assert tasks[1].id == "data_extract_002"

    threading.Thread(target=accomplish_task, args=(plan, tasks[0])).start()
    threading.Thread(target=accomplish_task, args=(plan, tasks[1])).start()

    print("has next one task")

    assert plan.has_next() == True

    tasks = plan.next()

    assert len(tasks) == 1

    assert tasks[0].id == "data_clean_001"

    threading.Thread(target=arise_exception_task,
                     args=(plan, tasks[0])).start()

    with pytest.raises(ValueError, match="arise"):
        plan.has_next()

    threading.Thread(target=accomplish_task, args=(plan, tasks[0])).start()

    while plan.has_next():
        pass


def accomplish_task(plan: AsyncPlan, task: TaskStep):
    time.sleep(1)

    plan.update_task_result(task.id, TaskResult(
        content="", status="completed", goal=task.task, task=task))


def arise_exception_task(plan: AsyncPlan, task: TaskStep):
    time.sleep(1)

    plan.notify_error(ValueError("arise"))
