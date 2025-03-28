import pytest
from backend.config import read_config


@pytest.mark.asyncio
async def test_read_config():
    config = read_config()

    assert config is not None
