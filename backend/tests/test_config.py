import pytest
from backend.configure import read_config


@pytest.mark.asyncio
async def test_read_config():
    config = read_config()

    assert config is not None
