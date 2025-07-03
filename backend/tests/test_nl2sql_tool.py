import json
import pickle
from typing import Dict, List
import pytest
from backend.config.config import Database
from backend.config.configure import Configure
from backend.tool.nl2sql import DatabaseSchema, NLToSQL, format_schema
from backend.util.db import Connection

from . import example_table_schema

# @see test_db crate initial data


def validation_result(connection_params: Database, final_sql: str):

    conn = Connection(connection_params)
    r = conn.exec(final_sql)

    assert r is not None


@pytest.fixture
def connection_params():
    return Configure.config.database


@pytest.mark.asyncio
async def test_run_one_task(connection_params):
    tool = NLToSQL()

    database_schema: List[DatabaseSchema] = [
        DatabaseSchema.loads({"db_id": "example", "connection": connection_params,
                              "table_schema_dict": example_table_schema})
    ]

    final_sql = await tool.exec(database_schema=database_schema,
                                query="How many users are there in total?")

    # select role is administrator user email address
    # "SELECT DISTINCT user_profile.email FROM user_profile INNER JOIN roles ON user_profile.role_id = roles.role_id WHERE roles.role_name = 'administrator'"

    # How many users are there in total?
    # SELECT COUNT(DISTINCT "user_id") AS total_users FROM "user_profile"

    validation_result(connection_params, final_sql)


@pytest.mark.asyncio
async def test_run_multi_task(connection_params):
    tool = NLToSQL()

    database_schema: List[DatabaseSchema] = [
        DatabaseSchema.loads({"db_id": "example", "connection": connection_params,
                              "table_schema_dict": example_table_schema}),
        DatabaseSchema.loads({"db_id": "example", "connection": connection_params,
                              "table_schema_dict": example_table_schema})
    ]

    final_sql = await tool.exec(database_schema=database_schema,
                                query="select role is administrator user email address")

    validation_result(connection_params, final_sql)


@pytest.mark.asyncio
async def test_select_final_sql_query():

    save_path = Configure.data_dir / 'alphasql' / "default.pkl"

    if not save_path.exists():
        save_path.parent.mkdir(parents=True, exist_ok=True)

    with open(save_path, "rb") as f:
        nodes = pickle.load(f)

    tool = NLToSQL()

    connection_group: Dict[str, Connection] = {
        'default': Connection(Configure.config.database)}

    final_sql = tool._select_final_sql_query(
        nodes=nodes, connection_group=connection_group)

    print(final_sql)


def test_format():
    schema = json.loads('{"db_id": "default", "connection": {"type": "sqlite", "db_name": "sqlite.db", "host": null, "port": null, "username": null, "password": null}, "table_schema_dict": {"table_name": "user_profile", "columns": {"user_id": {"column_type": "INT", "expanded_column_name": "User Identifier", "column_description": "The unique ID of the user", "value_description": "Auto-incrementing ID", "value_examples": [], "primary_key": true, "foreign_keys": []}, "username": {"column_type": "VARCHAR(50)", "expanded_column_name": "Username", "column_description": "User\'s login name", "value_description": "A unique handle used to identify the user", "value_examples": ["alice123", "bob_smith"], "primary_key": false, "foreign_keys": []}, "email": {"column_type": "VARCHAR(100)", "expanded_column_name": "Email Address", "column_description": "User\'s email", "value_description": "Must be unique across the system", "value_examples": ["alice@example.com", "bob@example.org"], "primary_key": false, "foreign_keys": []}, "role_id": {"column_type": "INT", "expanded_column_name": "Role Identifier", "column_description": "Foreign key to role table", "value_description": "Indicates the user\\u2019s role", "value_examples": [], "primary_key": false, "foreign_keys": [["roles", "role_id"]]}}}}')

    new_schema = format_schema(schema)

    assert isinstance(new_schema, DatabaseSchema)
