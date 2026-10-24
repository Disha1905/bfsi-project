from fastapi import APIRouter, Depends
from app.utils.anomaly_model import score_all_transactions
from app.utils.auth import get_current_user

router = APIRouter()

@router.get('/scored')
def scored_transactions(user=Depends(get_current_user)):
    return score_all_transactions()
