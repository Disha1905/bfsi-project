from fastapi import APIRouter

router = APIRouter(
    prefix='/api/v1/risk', tags=['Risk']
)

@router.get('/score')
async def get_risk_score():
    return {
        'risk_score': 45.0,
        'risk_level': 'Medium',
        'top_factors': [],
        'recommendations': []
    }

@router.get('/history')
async def get_risk_history():
    return {'history': []}
