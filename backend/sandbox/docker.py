import io
import os
import tarfile
from typing import Any, Dict, Optional
import uuid
import docker
from backend.sandbox.types import SandboxRuntimeError
from backend.util import logger
from backend.config.configure import Configure
from backend.sandbox.sandbox import Sandbox


class DockerSandbox(Sandbox):
    image: str = "nikolaik/python-nodejs"
    container = None

    def __init__(self,
                 id: Optional[str] = None,
                 base_url: Optional[str] = None,
                 container_path: str = '/data'):
        if id is None:
            self.id = str(uuid.uuid1())
        else:
            self.id = id
        if base_url is None:
            self.client = docker.from_env()
        else:
            self.client = docker.DockerClient(base_url=base_url)

        self._prerequisite()

        self.container_path = container_path

    def _prerequisite(self):
        """ Check if the Docker image exists, if not, pull it from the registry. """
        image = self.client.images.list(self.image)

        if image is None or len(image) == 0:
            logger.info(f"Pulling Docker image: {self.image}")
            try:
                self.client.images.pull(self.image)
            except docker.errors.APIError as e:
                logger.error(f"Error pulling Docker image {self.image}: {e}")

    async def run(self, **kwargs):
        source_path = Configure.data_dir.joinpath("sandbox", self.id)
        if source_path.exists() is False:
            source_path.mkdir(parents=True, exist_ok=True)

        self.container = self.client.containers.run(
            image=self.image,
            detach=True,
            name=self.id,
            stdin_open=True,
            tty=True,
            command="/bin/bash",
            mounts=[
                {"source": str(source_path.resolve()), "target": self.container_path, "type": "bind"}],
            network_mode="host",
            privileged=True,
            **kwargs)

        logger.debug(
            f"Docker container started with ID: {self.container.id}")

    async def exec(self, command: str) -> Dict[str, Any]:
        self._is_running_or_remove()
        try:
            return self.container.exec_run(command)
        except docker.errors.APIError as e:
            msg = f"Error executing command '{command}': {e}"
            logger.exception(msg)
            raise SandboxRuntimeError(msg)

    async def stat_file(self, path: str) -> bool:
        self._is_running_or_remove()
        try:
            command = f"ll {self._rewrite_path(path)}"
            (exit_code, output) = await self.exec(command)

            output = output.decode('utf-8').strip()
            if exit_code != 0:
                logger.error(f"Error getting file status {path}: {output}")
                return False
        except docker.errors.APIError as e:
            msg = f"Error getting file status {path}: {e}"
            logger.error(msg)
            raise SandboxRuntimeError(msg)

    async def mk_file(self, path: str) -> bool:
        self._is_running_or_remove()
        try:
            path = self._rewrite_path(path)
            command = f'mkdir -p "$(dirname "{path}")" && touch "{path}"'
            (exit_code, output) = await self.exec(command)
            if exit_code != 0:
                msg = f"Error creating file {path}: {output.decode('utf-8').strip()}"
                logger.exception(msg)
                raise SandboxRuntimeError(msg)
            return True
        except docker.errors.APIError as e:
            msg = f"Error creating file {path}: {e}"
            logger.exception(msg)
            raise SandboxRuntimeError(msg)

    async def read_file(self, path: str) -> bytes:
        self._is_running_or_remove()
        try:
            path = self._rewrite_path(path)
            (stream, stat) = self.container.get_archive(path)
            tar_data = b"".join(stream)
            tar_stream = io.BytesIO(tar_data)

            tar = tarfile.open(fileobj=tar_stream, mode='r')

            file_name = os.path.basename(path)

            file_member = tar.getmember(file_name)
            file_content = tar.extractfile(file_member).read()

            tar.close()
            return file_content
        except docker.errors.APIError as e:
            msg = f"Error reading file {path}: {e}"
            logger.exception(msg)
            raise SandboxRuntimeError(msg)
        except (tarfile.TarError, KeyError) as e:
            msg = f"Error extracting file from archive {path}: {e}"
            logger.exception(msg)
            raise SandboxRuntimeError(msg)

    async def write_file(self, path: str, content: bytes) -> bool:
        self._is_running_or_remove()
        try:
            path = self._rewrite_path(path)
            tar_stream = io.BytesIO()
            tar = tarfile.TarFile(fileobj=tar_stream, mode='w')

            file_name = os.path.basename(path)
            dir_path = os.path.dirname(path)

            tarinfo = tarfile.TarInfo(name=file_name)
            tarinfo.size = len(content)
            tarinfo.mode = 0o644

            tar.addfile(tarinfo, io.BytesIO(content))
            tar.close()

            tar_stream.seek(0)
            return self.container.put_archive(dir_path or '/', tar_stream.getvalue())
        except docker.errors.APIError as e:
            msg = f"Error writing file {path}: {e}"
            logger.exception(msg)
            raise SandboxRuntimeError(msg)

    async def logs(self) -> str:
        self._is_running_or_remove()
        logs = self.container.logs(stream=False)
        return str(logs)

    async def exit(self):
        if self.container:
            self.container.stop()
            self.container.remove()
            logger.debug("Docker container stopped and removed.")

    def _is_running_or_remove(self):
        """ if container not running or does not exist, remove it and raise an error """

        if self.container is None:
            raise RuntimeError("Sandbox is not running or does not exist.")

        # reload attributes to get the latest status
        self.container.reload()

        if self.container.status != 'running':
            self.exit()
            raise RuntimeError("Sandbox is not running or does not exist.")

    def _rewrite_path(self, path: str) -> str:
        """
        Rewrite the path to the container's mount point.
        """
        if not path.startswith(self.container_path):
            path = self.container_path + '/' + path
        return path
