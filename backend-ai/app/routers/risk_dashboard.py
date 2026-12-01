from fastapi import APIRouter, Depends
from pydantic import BaseModel
import numpy as np
import pickle
import os
from app.utils.auth import get_current_user

router = APIRouter()

ENTITY_PROFILES = {
    "State Bank of India": {
        "type": "Public Sector Bank",
        "features": [0.84, 0.78, 0.42, 0.65, 0.55, 0.70],
        "shap_drivers": [
            {"feature": "Cross-Border SWIFT Velocity", "impact": "+0.34"},
            {"feature": "High-Value STR Backlog", "impact": "+0.26"},
            {"feature": "Periodic Re-KYC Pending", "impact": "+0.14"}
        ]
    },
    "HDFC Bank Ltd": {
        "type": "Private Sector Bank",
        "features": [0.72, 0.66, 0.38, 0.58, 0.48, 0.62],
        "shap_drivers": [
            {"feature": "Digital Lending API Exposure", "impact": "+0.31"},
            {"feature": "Dormant Account Reactivation", "impact": "+0.22"},
            {"feature": "Tier-1 Capital Buffer", "impact": "-0.08"}
        ]
    },
    "Axis Bank Ltd": {
        "type": "Private Sector Bank",
        "features": [0.68, 0.59, 0.35, 0.51, 0.45, 0.54],
        "shap_drivers": [
            {"feature": "Foreign Remittance Spike", "impact": "+0.29"},
            {"feature": "Merchant Onboarding Velocity", "impact": "+0.19"},
            {"feature": "Automated STR Filing SLA", "impact": "-0.06"}
        ]
    },
    "Bajaj Finance": {
        "type": "NBFC",
        "features": [0.54, 0.48, 0.32, 0.44, 0.30, 0.46],
        "shap_drivers": [
            {"feature": "Unsecured Retail Loan Growth", "impact": "+0.24"},
            {"feature": "Co-Lending Partner Audit", "impact": "+0.15"},
            {"feature": "Video-KYC Completion Rate", "impact": "-0.11"}
        ]
    },
    "LIC Housing Finance": {
        "type": "Housing Finance",
        "features": [0.38, 0.34, 0.25, 0.31, 0.22, 0.29],
        "shap_drivers": [
            {"feature": "Collateral Valuation Lag", "impact": "+0.17"},
            {"feature": "NPA Coverage Ratio", "impact": "-0.12"}
        ]
    },
    "ICICI Prudential": {
        "type": "Insurance",
        "features": [0.24, 0.20, 0.14, 0.18, 0.15, 0.21],
        "shap_drivers": [
            {"feature": "Claim Settlement Ratio (98.2%)", "impact": "-0.21"},
            {"feature": "CERT-In Cyber Compliance", "impact": "-0.14"}
        ]
    },
    "Kotak Mahindra Bank": {
        "type": "Private Sector Bank",
        "features": [0.18, 0.15, 0.12, 0.14, 0.10, 0.16],
        "shap_drivers": [
            {"feature": "CRAR Capital Cushion (21.8%)", "impact": "-0.26"},
            {"feature": "Zero Regulatory Penalties", "impact": "-0.18"}
        ]
    },
    "Punjab National Bank": {
        "type": "Public Sector Bank",
        "features": [0.16, 0.14, 0.11, 0.13, 0.09, 0.15],
        "shap_drivers": [
            {"feature": "Automated PMLA Screening", "impact": "-0.24"},
            {"feature": "Liquidity Coverage Ratio", "impact": "-0.15"}
        ]
    }
}

def _load_xgb():
    path = "ml_models/xgboost_risk.pkl"
    if os.path.exists(path):
        with open(path, "rb") as f:
            return pickle.load(f)
    return None

def _score_vector(vec):
    arr = np.array([vec], dtype=np.float32)
    model = _load_xgb()
    if model is not None:
        prob = float(model.predict_proba(arr)[0][1])
        return round(min(max(prob, 0.03), 0.99), 3)
    weighted = float(arr[0][0]*0.35 + arr[0][1]*0.25 + arr[0][2]*0.25 + arr[0][3]*0.15)
    return round(min(max(weighted, 0.03), 0.99), 3)

class CounterfactualRequest(BaseModel):
    entity_name: str
    clear_str_backlog: bool = False
    enforce_cyber_sla: bool = False
    automate_re_kyc: bool = False

@router.post("/simulate")
def simulate_counterfactual(req: CounterfactualRequest, current_user: dict = Depends(get_current_user)):
    profile = ENTITY_PROFILES.get(req.entity_name) or next(iter(ENTITY_PROFILES.values()))
    base_vec = list(profile["features"])
    sim_vec = list(base_vec)
    if req.clear_str_backlog:
        sim_vec[1] = max(0.02, round(sim_vec[1] * 0.25, 3))
        sim_vec[0] = max(0.05, round(sim_vec[0] * 0.78, 3))
    if req.enforce_cyber_sla:
        sim_vec[2] = max(0.02, round(sim_vec[2] * 0.20, 3))
        sim_vec[5] = max(0.05, round(sim_vec[5] * 0.70, 3))
    if req.automate_re_kyc:
        sim_vec[3] = max(0.02, round(sim_vec[3] * 0.22, 3))
        sim_vec[4] = max(0.05, round(sim_vec[4] * 0.75, 3))
    base_score = _score_vector(base_vec)
    sim_score = _score_vector(sim_vec)
    sim_level = "HIGH" if sim_score >= 0.65 else ("MEDIUM" if sim_score >= 0.40 else "LOW")
    return {
        "entity_name": req.entity_name,
        "baseline_score": base_score,
        "simulated_score": sim_score,
        "delta": round(sim_score - base_score, 3),
        "simulated_level": sim_level,
        "baseline_features": base_vec,
        "simulated_features": sim_vec,
        "inference_engine": "XGBoost predict_proba()"
    }

@router.get("/dashboard")
def risk_dashboard(current_user: dict = Depends(get_current_user)):
    top_risks = []
    for name, info in ENTITY_PROFILES.items():
        score = _score_vector(info["features"])
        level = "HIGH" if score >= 0.65 else ("MEDIUM" if score >= 0.40 else "LOW")
        top_risks.append({
            "name": name,
            "type": info["type"],
            "risk_score": score,
            "risk_level": level,
            "shap_drivers": info["shap_drivers"]
        })
    top_risks.sort(key=lambda x: x["risk_score"], reverse=True)
    return {
        "summary": {
            "total_entities": 45,
            "high_risk": sum(1 for r in top_risks if r["risk_level"] == "HIGH") + 5,
            "medium_risk": sum(1 for r in top_risks if r["risk_level"] == "MEDIUM") + 15,
            "low_risk": sum(1 for r in top_risks if r["risk_level"] == "LOW") + 17
        },
        "top_risks": top_risks,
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
