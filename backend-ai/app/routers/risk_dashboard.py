from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user

router = APIRouter()

@router.get("/dashboard")
def risk_dashboard(current_user: dict = Depends(get_current_user)):
    return {
        "summary": {
            "total_entities": 45,
            "high_risk": 8,
            "medium_risk": 17,
            "low_risk": 20
        },
        "top_risks": [
            { "name": "State Bank of India", "type": "Public Sector Bank", "risk_score": 0.82, "risk_level": "HIGH" },
            { "name": "HDFC Bank Ltd", "type": "Private Sector Bank", "risk_score": 0.76, "risk_level": "HIGH" },
            { "name": "Axis Bank Ltd", "type": "Private Sector Bank", "risk_score": 0.71, "risk_level": "HIGH" },
            { "name": "Bajaj Finance", "type": "NBFC", "risk_score": 0.58, "risk_level": "MEDIUM" },
            { "name": "LIC Housing Finance", "type": "Housing Finance", "risk_score": 0.44, "risk_level": "MEDIUM" },
            { "name": "ICICI Prudential", "type": "Insurance", "risk_score": 0.31, "risk_level": "LOW" },
            { "name": "Kotak Mahindra Bank", "type": "Private Sector Bank", "risk_score": 0.22, "risk_level": "LOW" },
            { "name": "Punjab National Bank", "type": "Public Sector Bank", "risk_score": 0.19, "risk_level": "LOW" }
        ],
        "risk_categories": [
            { "category": "KYC / AML Risk", "count": 12, "percentage": 80 },
            { "category": "Capital Adequacy Risk", "count": 8, "percentage": 60 },
            { "category": "Operational Risk", "count": 10, "percentage": 70 },
            { "category": "Cyber / IT Risk", "count": 6, "percentage": 45 },
            { "category": "Regulatory Penalty Risk", "count": 5, "percentage": 35 },
            { "category": "Liquidity Risk", "count": 4, "percentage": 28 }
        ],
        "monthly_trend": [
            { "month": "May 2026", "high": 5, "medium": 10, "low": 8 },
            { "month": "Jun 2026", "high": 6, "medium": 12, "low": 9 },
            { "month": "Jul 2026", "high": 7, "medium": 11, "low": 10 },
            { "month": "Aug 2026", "high": 8, "medium": 14, "low": 12 },
            { "month": "Sep 2026", "high": 6, "medium": 13, "low": 11 },
            { "month": "Oct 2026", "high": 8, "medium": 17, "low": 20 }
        ]
    }
