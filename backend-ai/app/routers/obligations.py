from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(
    prefix='/api/v1/obligations', tags=['Obligations']
)

class ObligationCreate(BaseModel):
    title: str
    obligation_type: str
    deadline: datetime
    priority: Optional[str] = 'medium'

@router.get('')
async def get_obligations():
    return {'obligations': []}

@router.post('')
async def create_obligation(payload: ObligationCreate):
    return {'message': 'Obligation created'}

@router.get('/deadlines/upcoming')
async def get_upcoming_deadlines():
    return {'deadlines': []}
