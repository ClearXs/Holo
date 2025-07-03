import pytest
from backend.sandbox.docker import DockerSandbox


@pytest.mark.asyncio
async def test_startup():
    docker = DockerSandbox()

    await docker.run()

    await docker.exit()


@pytest.mark.asyncio
async def test_exec():
    docker = DockerSandbox()

    await docker.run()

    output = await docker.exec("echo 'Hello, World!'")
    assert output.strip() == "Hello, World!"

    await docker.exit()


@pytest.mark.asyncio
async def test_logs():
    docker = DockerSandbox()

    await docker.run()

    await docker.logs()

    await docker.exit()


@pytest.mark.asyncio
async def test_read_file():
    docker = DockerSandbox()

    await docker.run()

    # Create a test file in the sandbox
    test_file_path = "/data/test.txt"
    await docker.mk_file(test_file_path)
    await docker.write_file(test_file_path, b"Test content")

    content = await docker.read_file(test_file_path)
    assert content == b"Test content"

    await docker.exit()
