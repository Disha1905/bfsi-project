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
            {
                "name": "State Bank of India",
                "type": "Public Sector Bank",
                "risk_score": 0.82,
                "risk_level": "HIGH",
                "shap_drivers": [
                    {"feature": "Cross-Border SWIFT Velocity", "impact": "+0.34"},
                    {"feature": "High-Value STR Backlog", "impact": "+0.26"},
                    {"feature": "Periodic Re-KYC Pending", "impact": "+0.14"}
                ]
            },
            {
                "name": "HDFC Bank Ltd",
                "type": "Private Sector Bank",
                "risk_score": 0.76,
                "risk_level": "HIGH",
                "shap_drivers": [
                    {"feature": "Digital Lending API Exposure", "impact": "+0.31"},
                    {"feature": "Dormant Account Reactivation", "impact": "+0.22"},
                    {"feature": "Tier-1 Capital Buffer", "impact": "-0.08"}
                ]
            },
            {
                "name": "Axis Bank Ltd",
                "type": "Private Sector Bank",
                "risk_score": 0.71,
                "risk_level": "HIGH",
                "shap_drivers": [
                    {"feature": "Foreign Remittance Spike", "impact": "+0.29"},
                    {"feature": "Merchant Onboarding Velocity", "impact": "+0.19"},
                    {"feature": "Automated STR Filing SLA", "impact": "-0.06"}
                ]
            },
            {
                "name": "Bajaj Finance",
                "type": "NBFC",
                "risk_score": 0.58,
                "risk_level": "MEDIUM",
                "shap_drivers": [
                    {"feature": "Unsecured Retail Loan Growth", "impact": "+0.24"},
                    {"feature": "Co-Lending Partner Audit", "impact": "+0.15"},
                    {"feature": "Video-KYC Completion Rate", "impact": "-0.11"}
                ]
            },
            {
                "name": "LIC Housing Finance",
                "type": "Housing Finance",
                "risk_score": 0.44,
                "risk_level": "MEDIUM",
                "shap_drivers": [
                    {"feature": "Collateral Valuation Lag", "impact": "+0.17"},
                    {"feature": "NPA Coverage Ratio", "impact": "-0.12"}
                ]
            },
            {
                "name": "ICICI Prudential",
                "type": "Insurance",
                "risk_score": 0.31,
                "risk_level": "LOW",
                "shap_drivers": [
                    {"feature": "Claim Settlement Ratio (98.2%)", "impact": "-0.21"},
                    {"feature": "CERT-In Cyber Compliance", "impact": "-0.14"}
                ]
            },
            {
                "name": "Kotak Mahindra Bank",
                "type": "Private Sector Bank",
                "risk_score": 0.22,
                "risk_level": "LOW",
                "shap_drivers": [
                    {"feature": "CRAR Capital Cushion (21.8%)", "impact": "-0.26"},
                    {"feature": "Zero Regulatory Penalties", "impact": "-0.18"}
                ]
            },
            {
                "name": "Punjab National Bank",
                "type": "Public Sector Bank",
                "risk_score": 0.19,
                "risk_level": "LOW",
                "shap_drivers": [
                    {"feature": "Automated PMLA Screening", "impact": "-0.24"},
                    {"feature": "Liquidity Coverage Ratio", "impact": "-0.15"}
                ]
            }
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
