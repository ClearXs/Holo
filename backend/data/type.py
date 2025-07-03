import abc

from backend.config.config import Config


class DataStore(abc.ABC):

    @abc.abstractmethod
    def refresh(self, config: Config):
        pass

    @abc.abstractmethod
    def setup(self, config: Config):
        pass
