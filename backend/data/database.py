from typing import Optional
from sqlalchemy import Engine
from sqlmodel import SQLModel, create_engine
from backend.config import Config
from backend.data.type import DataStore
from backend.models import Knowledge, Document


class Database(DataStore):
    engine: Optional[Engine] = None

    def refresh(self, config: Config):
        """
        refresh database
        """
        self.setup(config)

    def setup(self, config: Config):
        url = f"postgresql+psycopg2://{config.database.username}:{config.database.password}@{config.database.host}:{config.database.port}/{config.database.database}"
        engine = create_engine(url)
        SQLModel.metadata.create_all(engine)
        self.engine = engine
