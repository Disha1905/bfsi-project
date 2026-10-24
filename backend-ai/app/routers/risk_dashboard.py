from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user

router = APIRouter()

RISK_DATA = {
    'summary': {
        'total_entities': 45,
        'high_risk': 8,
        'medium_risk': 17,
        'low_risk': 20,
        'avg_risk_score': 0.42,
        'last_updated': '2026-10-24T09:00:00'
    },
    'top_risks': [
        {'entity': 'HDFC Bank', 'risk_score': 0.82, 'risk_level': 'HIGH',   'primary_factor': 'KYC gaps',          'change': +0.12},
        {'entity': 'Yes Bank',  'risk_score': 0.76, 'risk_level': 'HIGH',   'primary_factor': 'AML exposure',      'change': +0.08},
        {'entity': 'PNB',       'risk_score': 0.71, 'risk_level': 'HIGH',   'primary_factor': 'Capital adequacy',  'change': -0.03},
        {'entity': 'Axis Bank', 'risk_score': 0.58, 'risk_level': 'MEDIUM', 'primary_factor': 'Reporting delays',  'change': +0.05},
        {'entity': 'ICICI Bank','risk_score': 0.44, 'risk_level': 'MEDIUM', 'primary_factor': 'Digital risk',      'change': -0.07},
        {'entity': 'SBI',       'risk_score': 0.31, 'risk_level': 'LOW',    'primary_factor': 'Operational risk',  'change': -0.02},
        {'entity': 'Kotak Bank','risk_score': 0.22, 'risk_level': 'LOW',    'primary_factor': 'Minimal exposure',  'change': -0.04},
        {'entity': 'BOB',       'risk_score': 0.19, 'risk_level': 'LOW',    'primary_factor': 'Compliant',         'change': +0.01},
    ],
    'risk_categories': [
        {'category': 'KYC / AML Risk',        'score': 0.68, 'trend': 'increasing'},
        {'category': 'Capital Adequacy Risk',  'score': 0.54, 'trend': 'stable'},
        {'category': 'Operational Risk',       'score': 0.41, 'trend': 'decreasing'},
        {'category': 'Cyber / IT Risk',        'score': 0.63, 'trend': 'increasing'},
        {'category': 'Regulatory Penalty Risk','score': 0.47, 'trend': 'stable'},
        {'category': 'Liquidity Risk',         'score': 0.35, 'trend': 'decreasing'},
    ],
    'monthly_trend': [
        {'month': 'May 2026',  'avg_score': 0.38},
        {'month': 'Jun 2026',  'avg_score': 0.41},
        {'month': 'Jul 2026',  'avg_score': 0.39},
        {'month': 'Aug 2026',  'avg_score': 0.44},
        {'month': 'Sep 2026',  'avg_score': 0.46},
        {'month': 'Oct 2026',  'avg_score': 0.42},
    ]
}

@router.get('/dashboard')
def get_risk_dashboard(current_user: dict = Depends(get_current_user)):
    return RISK_DATA

@router.get('/scores')
def get_risk_scores(current_user: dict = Depends(get_current_user)):
    return {'risk_scores': RISK_DATA['top_risks'], 'total': len(RISK_DATA['top_risks'])}
