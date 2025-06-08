import json

from pydantic import BaseModel
from backend.llm.graphify import json_schema_to_pydantic


class User(BaseModel):
    id: int
    name: str
    email: str
    age: int | None = None
    is_active: bool = True
    roles: list[str] = []


def test_json_schema_to_pydantic():

    json_schema = {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": "User",
        "type": "object",
        "required": ["id", "name", "email"],
        "properties": {
            "id": {
                "type": "integer",
                "minimum": 1
            },
            "name": {
                "type": "string",
                "minLength": 1
            },
            "email": {
                "type": "string",
                "format": "email"
            },
            "age": {
                "type": "integer",
                "minimum": 0
            },
            "is_active": {
                "type": "boolean",
                "default": True
            },
            "roles": {
                "type": "array",
                "items": {
                    "type": "string"
                },
                "default": []
            }
        },
        "additionalProperties": False
    }

    model = json_schema_to_pydantic(json_schema)

    assert len(User.model_fields) == len(model.model_fields)
