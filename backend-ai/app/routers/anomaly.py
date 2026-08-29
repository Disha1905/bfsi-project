from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter(
    prefix='/api/v1/anomaly', tags=['Anomaly']
)

class TransactionInput(BaseModel):
    amount: float
    frequency_7d: float
    hour_of_day: int
    counterparty_id: str
    account_id: str

@router.post('/detect')
async def detect_anomaly(
    transactions: List[TransactionInput]
):
    return {'results': []}

@router.get('/flagged')
async def get_flagged():
    return {'flagged': [], 'total': 0}

@router.put('/{transaction_id}/mark')
async def mark_transaction(
    transaction_id: str, status: str
):
    return {'message': 'Status updated'}
