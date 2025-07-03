from typing import Optional
from sqlalchemy import Engine
from sqlmodel import SQLModel, create_engine
from backend.config.config import Config
from backend.data.type import DataStore


class Database(DataStore):
    engine: Optional[Engine] = None

    def refresh(self, config: Config):
        """
        refresh database
        """
        self.setup(config)

    def setup(self, config: Config):
        db_type = config.database.db_type

        if db_type == 'sqlite':
            url = f'sqlite:///{str(config.data_dir)}/{config.database.database}'
        elif db_type == 'postgresql':
            url = f"postgresql+psycopg2://{config.database.username}:{config.database.password}@{config.database.host}:{config.database.port}/{config.database.database}"

        engine = create_engine(url)
        SQLModel.metadata.create_all(engine)
        self.engine = engine
