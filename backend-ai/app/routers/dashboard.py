from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user

router = APIRouter()

@router.get('/stats')
def get_stats(current_user: dict = Depends(get_current_user)):
    return {
        'total_tasks': 12,
        'pending_tasks': 4,
        'overdue_tasks': 2,
        'completed_tasks': 6,
        'total_transactions': 20,
        'anomaly_count': 3,
        'compliance_score': 87,
        'active_circulars': 6
    }
