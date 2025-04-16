import datetime
from typing import List, Optional
from fastapi import APIRouter
from sqlmodel import Session, col, select

from backend.configure import Configure
from backend.models import Cost
from backend.server.types import R, Filter, Page, Sort

router = APIRouter(prefix="/cost", tags=["cost"])


@router.post('/page', response_model=R[Page[Cost]])
def page_const(page: int,
               page_size: int,
               filters: Optional[List[Filter]] = None,
               sorts: Optional[List[Sort]] = None):
    with Session(Configure.database.engine) as session:
        clause = []
        if filters is not None:
            for filter in filters:
                clause.append(col(Cost[filter.id]))
                if filter.op == 'equals':
                    clause.append(col(Cost[filter.id]) == filter.value)
                elif filter.op == 'contains':
                    clause.append(col(Cost[filter.id]).ilike(
                        f"%{filter.value}%"))
                elif filter.op == 'greater_than':
                    clause.append(col(Cost[filter.id]) > filter.value)
                elif filter.op == 'less_than':
                    clause.append(col(Cost[filter.id]) < filter.value)
                elif filter.op == 'between':
                    starttime = datetime.datetime.strptime(
                        filter.value[0], "%Y-%m-%d %H:%M:%S")
                    starttime.timestamp()
                    endtime = datetime.datetime.strptime(
                        filter.value[1], "%Y-%m-%d %H:%M:%S")
                    clause.append(col(Cost.create_at).between(
                        starttime.timestamp(), endtime.timestamp()))

            if sorts is not None:
                for sort in sorts:
                    if sort.desc == False:
                        clause.append(col(Cost[sort.id]).asc())
                    elif sort.desc:
                        clause.append(col(Cost[sort.id]).desc())

        count = session.exec(select(Cost).where(*clause)).count()

        results = session.exec(select(Cost).where(
            *clause).offset(page * page_size).limit(page_size)).all()

        return R(code=200, msg="success", data=Page(page=page, page_size=page_size, total=count, data=results))
