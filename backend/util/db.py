from typing import Any, List, Literal
from pydantic import BaseModel
from sqlmodel import Session, create_engine, SQLModel, text

from backend.config.config import Database


class Connection:

    def __init__(self, params: Database):

        db_type = params.db_type
        db_name = params.database
        username = params.username
        password = params.password
        host = params.host
        port = params.port

        self.params = params

        from backend.config.configure import Configure

        if db_type == "sqlite":
            self.engine = create_engine(
                f'sqlite:///{str(Configure.data_dir)}/{db_name}', echo=True)
        elif params.db_type == "postgresql":
            self.engine = create_engine(
                f"postgresql+psycopg://{username}:{password}@{host}:{port}/{db_name}", echo=True)
        elif db_type == "mysql":
            self.engine = create_engine(
                f"mysql+pymysql://{username}:{password}@{host}:{port}/{db_name}", echo=True)
        elif db_type == 'hive':
            pass
        else:
            raise ValueError(f"Not support database type {db_type}")

        SQLModel.metadata.create_all(self.engine)

    def exec(self, sql: str):
        with Session(self.engine) as session:
            r = session.exec(text(sql))
            session.commit()
            return r

    def select(self, sql: str) -> List[Any]:
        with Session(self.engine) as session:
            r = session.exec(text(sql)).fetchall()
            session.commit()
            return r

    def close(self):
        self.engine.dispose(True)

    def get_connection_params(self) -> Database:
        return self.params
