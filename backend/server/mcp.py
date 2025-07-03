from typing import List
import uuid
from fastapi import APIRouter
from sqlmodel import Session, select

from backend.config.configure import Configure
from backend.server.models import MCP, MCPPublic
from backend.server.types import R

router = APIRouter(prefix='/mcp', tags=['mcp'])


@router.post('/add', response_model=R[MCPPublic])
def add_mcp(mcp: MCPPublic):
    with Session(Configure.database.engine) as session:
        mcp = MCP(
            name=mcp.name,
            icon=mcp.icon,
            servers=mcp.servers
        )
        session.add(mcp)
        session.commit()
        session.close()

    return R(code=200, msg="success", data=mcp)


@router.put('/update', response_model=R[bool])
def update_mcp(mcp: MCPPublic):
    with Session(Configure.database.engine) as session:
        stmt = select(MCP).where(MCP.id == uuid.UUID(mcp.id))
        db_mcp = session.exec(stmt).one()[0]
        db_mcp.name = mcp.name
        db_mcp.icon = mcp.icon
        db_mcp.description = mcp.description
        db_mcp.server = mcp.server
        session.add(mcp)
        session.commit()
        session.refresh(db_mcp)
    return R(code=200, msg="success", data=db_mcp)


@router.get('/list', response_model=R[List[MCPPublic]])
def list_mcp():
    with Session(Configure.database.engine) as session:
        stmt = select(MCP).limit(10)
        result = session.exec(stmt).all()

    return R(code=200, msg="success", data=[row[0] for row in result])


@router.delete('/delete', response_model=R[bool])
def delete_mcp(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(MCP).where(MCP.id == uuid.UUID(id))
        result = session.exec(stmt).first()
        if result is None:
            return R(code=404, msg="mcp not found", data=False)
        session.delete(result[0])
        session.commit()
    return R(code=200, msg="success", data=True)
