
from backend.alphasql.database.schema import ColumnSchema, TableSchema
from backend.alphasql.task import Task


def create_column_schema(column_info):
    return ColumnSchema(
        original_column_name=column_info["original_column_name"],
        column_type=column_info["column_type"],
        expanded_column_name=column_info["expanded_column_name"],
        column_description=column_info["column_description"],
        value_description=column_info["value_description"],
        value_examples=column_info["value_examples"],
        primary_key=column_info["primary_key"],
        foreign_keys=column_info["foreign_keys"],
        referenced_by=column_info['referenced_by']
    )

# 创建表schema


def create_table_schema(name, table_info):
    columns = {
        col_name: create_column_schema(col_info)
        for col_name, col_info in table_info["columns"].items()
    }
    return TableSchema(name=name, columns=columns)


example_table_schema = {
    "user_profile": TableSchema.from_table_schema_dict({
        "table_name": "user_profile",
        "columns": {
            "user_id": {
                "original_column_name": "user_id",
                "expanded_column_name": "User Identifier",
                "column_type": "INT",
                "column_description": "The unique ID of the user",
                "value_description": "Auto-incrementing ID",
                "value_examples": [],
                "primary_key": True,
                "foreign_keys": [],
                "referenced_by": []
            },
            "username": {
                "original_column_name": "username",
                "expanded_column_name": "Username",
                "column_type": "VARCHAR(50)",
                "column_description": "User's login name",
                "value_description": "A unique handle used to identify the user",
                "value_examples": ["alice123", "bob_smith"],
                "primary_key": False,
                "foreign_keys": [],
                "referenced_by": []
            },
            "email": {
                "original_column_name": "email",
                "expanded_column_name": "Email Address",
                "column_type": "VARCHAR(100)",
                "column_description": "User's email",
                "value_description": "Must be unique across the system",
                "value_examples": ["alice@example.com", "bob@example.org"],
                "primary_key": False,
                "foreign_keys": [],
                "referenced_by": []
            },
            "role_id": {
                "original_column_name": "role_id",
                "expanded_column_name": "Role Identifier",
                "column_type": "INT",
                "column_description": "Foreign key to role table",
                "value_description": "Indicates the user's role",
                "value_examples": [],
                "primary_key": False,
                "foreign_keys": [("roles", "role_id")],
                "referenced_by": []
            }
        }
    })}

task = Task(
    question_id=1,
    db_id="default",
    question="查找所有管理员用户的邮箱地址",
    # evidence="需要查询user_profile表中role_id对应的roles表中role_name为'admin'的用户邮箱",
    evidence="",
    sql=None,  # 这是我们要通过MCTS求解的
    difficulty="medium",
    schema_context=None,  # 这个会在MCTSSolver中自动生成
    table_schema_dict=example_table_schema
)
