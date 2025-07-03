
import pytest

from backend.mcp.db import get_all_table_column_schema


@pytest.mark.asyncio
async def test_db_schema():

    db_schema = get_all_table_column_schema()

    # Test if the schema is initialized correctly
    assert db_schema is not None

    # Test if the schema has the expected tables
    expected_tables = ['users', 'products', 'orders']
    actual_tables = await db_schema.get_tables()

    assert set(expected_tables).issubset(set(actual_tables))

    # Test if a specific table exists
    assert await db_schema.table_exists('users') is True
    assert await db_schema.table_exists('non_existent_table') is False
