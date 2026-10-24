from fastapi import APIRouter, Depends
from app.utils.risk_model import predict_risk
from app.utils.auth import get_current_user

router = APIRouter()

@router.get('/dashboard')
def risk_dashboard(user=Depends(get_current_user)):
    return predict_risk()
