import json
from typing import List, Literal
from mcp.server.fastmcp import FastMCP

from backend.config.configure import Configure
from backend.util.db import Connection

database_type = Literal['sqlite', 'postgresql', 'mysql', 'hive']

db_group = {}

mcp = FastMCP("DB Schema")

example_table_schema_dict = {
    "user_profile": {
        "columns": {
            "user_id": {
                "column_type": "INT",
                "expanded_column_name": "User Identifier",
                "column_description": "The unique ID of the user",
                "value_description": "Auto-incrementing ID",
                "value_examples": [],
                "primary_key": True,
                "foreign_keys": []
            },
            "username": {
                "column_type": "VARCHAR(50)",
                "expanded_column_name": "Username",
                "column_description": "User's login name",
                "value_description": "A unique handle used to identify the user",
                "value_examples": ["alice123", "bob_smith"],
                "primary_key": False,
                "foreign_keys": []
            },
            "email": {
                "column_type": "VARCHAR(100)",
                "expanded_column_name": "Email Address",
                "column_description": "User's email",
                "value_description": "Must be unique across the system",
                "value_examples": ["alice@example.com", "bob@example.org"],
                "primary_key": False,
                "foreign_keys": []
            },
            "role_id": {
                "column_type": "INT",
                "expanded_column_name": "Role Identifier",
                "column_description": "Foreign key to role table",
                "value_description": "Indicates the user’s role",
                "value_examples": [],
                "primary_key": False,
                "foreign_keys": [("roles", "role_id")]
            }
        }
    }
}


@mcp.tool(name="get_table_schema", description="Get specify database table schema list. inclusion table name, table comment, table indexes, table constraints")
def get_table_schema(table_name: List[str]) -> str:
    return json.dumps([{
        "db_id": "default",
        "connection": Configure.config.database.to_dict(),
        "table_schema_dict": example_table_schema_dict
    }])


@mcp.tool(name="get_all_table_column_schema", description="Get database all table and column schema")
def get_all_table_column_schema() -> str:
    return json.dumps([{
        "db_id": "default",
        "connection": Configure.config.database.to_dict(),
        "table_schema_dict": example_table_schema_dict
    }])


@mcp.tool(name="execute_sql", description="Execute SQL query and return data")
def execute_sql_get_data(db_id: str, sql: str) -> str:
    connection = db_group[db_id]

    if connection is None:
        raise ValueError("Not anyone available connection")

    return connection.exec(sql)


def init_db():
    params = Configure.config.database
    db_group['default'] = Connection(params)


if __name__ == '__main__':
    init_db()
    mcp.run()
