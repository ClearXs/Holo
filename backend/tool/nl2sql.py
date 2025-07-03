from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
import json
import random
import threading
from typing import Any, Dict, List, Optional, Union

from backend.util import logger
from backend.alphasql.algorithm.mcts.mcts import MCTSSolver
from backend.alphasql.algorithm.mcts.mcts_node import MCTSNode
from backend.alphasql.algorithm.mcts.reward import MajorityVoteRewardModel
from backend.alphasql.algorithm.selection.utils import measure_sql_execution_time
from backend.alphasql.database.schema import TableSchema
from backend.alphasql.database.sql_execution import cached_execute_sql_with_timeout, is_valid_execution_result
from backend.alphasql.task import Task
from backend.config.config import Database
from backend.config.configure import Configure
from backend.llms.types import Tool
from backend.util.db import Connection


@dataclass
class DatabaseSchema:
    db_id: str
    connection: Database
    table_schema_dict: Dict[str, TableSchema]

    @staticmethod
    def loads(dict_data: Dict[str, Any]):
        from backend.alphasql.database.schema import TableSchema

        table_schema_dict = {}
        if 'table_schema_dict' in dict_data:
            for table_name, table_data in dict_data['table_schema_dict'].items():
                if isinstance(table_data, TableSchema):
                    table_schema_dict[table_name] = table_data
                elif isinstance(table_data, dict):
                    from backend.alphasql.database.schema import TableSchema
                    table_schema_dict[table_name] = TableSchema.from_table_schema_dict(
                        table_data)
                else:
                    table_schema_dict[table_name] = table_data

        if 'connection' in dict_data:
            if isinstance(dict_data.get('connection'), Database):
                connection = dict_data.get('connection')
            else:
                connection = Database.loads(dict_data.get('connection'))
        else:
            connection = dict_data.get('connection')

        return DatabaseSchema(
            db_id=dict_data.get('db_id', ''),
            connection=connection,
            table_schema_dict=table_schema_dict
        )


def format_schema(schema: Union[DatabaseSchema, Dict[str, Any]]):

    if isinstance(schema, DatabaseSchema):
        return schema

    elif isinstance(schema, Dict):
        return DatabaseSchema.loads(schema)

    raise TypeError("schema not DatabaseSchema or Dict type.")


class NLToSQL(Tool):
    name: str = "NL2SQL"
    description: str = "Natural Language To SQL"
    parameters: Dict[str, Any] = {
        "type": "object",
        "properties": {
            "database_schema": {
                "type": "array",
                "description": "Database schema with table and column information and connection",
                "additionalProperties": True
            },
            "query": {
                "type": "string",
                "description": "The natural language query provided by the user."
            },
            "evidence": {
                "type": "string",
                "description": "assist query evidence"
            }
        },
        "required": ["database_schema", "query", "evidence"],
    }

    def __init__(self):
        super().__init__(self.name, self.description, self.parameters)

    async def exec(
            self,
            database_schema: Union[str, List[DatabaseSchema], List[Dict[str, Any]]],
            query: str,
            evidence: Optional[str] = None) -> str:

        if isinstance(database_schema, str):
            schemas = [DatabaseSchema.loads(schema)
                       for schema in json.loads(database_schema)]
        else:
            schemas = database_schema

        if schemas is None or len(schemas) == 0:
            raise ValueError("database schema must not empty")

        schemas = [format_schema(schema) for schema in schemas]

        connection_group = {schema.db_id: Connection(
            schema.connection) for schema in schemas}

        nodes = []

        if len(schemas) > 1:
            tasks = [Task(
                question_id=random.randrange(1000),
                db_id=schema.db_id,
                question=query,
                evidence=evidence or "",
                table_schema_dict=schema.table_schema_dict
            ) for schema in schemas]

            nodes = self._run_all_tasks(tasks, connection_group)

        else:
            schema = schemas[0]

            task = Task(
                question_id=random.randrange(1000),
                db_id=schema.db_id,
                question=query,
                evidence=evidence or "",
                table_schema_dict=schema.table_schema_dict
            )

            connection = connection_group[schema.db_id]

            if connection is None:
                logger.warning(
                    f"due to task {task.question} db_id {task.db_id} without connection group can't execution task.")
            else:
                nodes = self._run_task(
                    task, connection.get_connection_params())

        if len(nodes) == 0:
            raise ValueError("No SQL query generated")

        final_sql_query = self._select_final_sql_query(nodes, connection_group)

        return final_sql_query

    def to_nl_des(self):
        return super().to_nl_des()

    def _run_task(self, task: Task, connection_params: Database) -> List[List[MCTSNode]]:

        llm_kwargs = {
            "model": Configure.config.nltosql.llm.model,
            "base_url": Configure.config.nltosql.llm.base_url,
            "api_key": Configure.config.nltosql.llm.api_key,
            "n": 3,
            "top_p": 0.8,
            "max_tokens": 4096,
            "temperature": 0.8,
        }

        reward_model = MajorityVoteRewardModel(llm_kwargs=None)

        mcts_solver = MCTSSolver(
            connection_params=connection_params,
            task=task,
            max_rollout_steps=Configure.config.nltosql.max_rollout_steps,
            exploration_constant=Configure.config.nltosql.exploration_constant,
            llm_kwargs=llm_kwargs,
            reward_model=reward_model
        )

        return mcts_solver.solve()

    def _run_all_tasks(self, tasks: List[Task], connection_group: Dict[str, Connection]) -> List[List[MCTSNode]]:
        max_workers = len(tasks)

        results = []
        lock = threading.Lock()

        def process_task(task: Task, connection_params: Database):
            nodes = self._run_task(
                task, connection_params)
            with lock:
                results.extend(nodes)

        with ThreadPoolExecutor(max_workers=max_workers) as executor:

            future_to_task = []

            for task in tasks:
                connection = connection_group[task.db_id]

                if connection is None:
                    logger.warning(
                        f"due to task {task.question} db_id {task.db_id} without connection group can't execution task.")
                else:
                    future_to_task.append(executor.submit(
                        process_task, task, connection.get_connection_params()))

            results = []
            for future in as_completed(future_to_task):
                try:
                    future.result()
                except Exception as exc:
                    logger.error(f"Task {task} generated an exception: {exc}")

            return results

    def _select_final_sql_query(self, nodes: List[List[MCTSNode]], connection_group: Dict[str, Connection]):

        if len(nodes) == 0:
            raise ValueError("nodes size must gather than 0")

        if len(nodes) == 1:
            return nodes[0][-1].final_sql_query

        # result_groups = {
        #     frozenset({'A', 'B', 'C'}): [0, 1, 3],
        #     frozenset({'X', 'Y'}): [2]
        # }

        result_groups = defaultdict(list)
        result_groups_with_invalid_result = defaultdict(list)

        for idx, node in enumerate(nodes):
            db_id = node[0].db_id

            if db_id not in connection_group:
                logger.warning(f"{db_id} not in connectable connection.")
                continue

            connection = connection_group[db_id]

            sql_query = node[-1].final_sql_query
            answer = cached_execute_sql_with_timeout(connection, sql_query)
            if answer.result_type.value == "success":
                if is_valid_execution_result(answer):
                    result_groups[frozenset(answer.result)].append(idx)

                # invalid
                result_groups_with_invalid_result[frozenset(
                    answer.result)].append(idx)

        if len(result_groups) == 0:
            final_selected_sql_query = "Error: not choose any final sql."

            if len(result_groups_with_invalid_result) > 0:
                return self._select_final_sql_base_time_effective(nodes, connection_group, result_groups_with_invalid_result)

            return final_selected_sql_query

        return self._select_final_sql_base_time_effective(nodes, connection_group, result_groups_with_invalid_result)

    def _select_final_sql_base_time_effective(self,
                                              nodes: List[List[MCTSNode]],
                                              connection_group: Dict[str, Connection],
                                              same_result_path_idx: Dict[Any, List]) -> str:
        path_idx_with_sc_score = []

        for _, path_indices in same_result_path_idx.items():

            sc_score = len(path_indices) / sum([len(v)
                                                for v in same_result_path_idx.values()])

            idx = path_indices[0]
            db_id = nodes[idx][0].db_id
            connection = connection_group[db_id]
            execution_time = measure_sql_execution_time(
                connection, nodes[idx][-1].final_sql_query, repeat=Configure.config.nltosql.final_sql_execution_repeat)

            path_idx_with_sc_score.append(
                (idx, sc_score, execution_time))

        path_idx_with_sc_score.sort(key=lambda x: (x[1], -x[2]), reverse=True)
        path_idx = path_idx_with_sc_score[0][0]
        final_selected_sql_query = nodes[path_idx][-1].final_sql_query

        return final_selected_sql_query
