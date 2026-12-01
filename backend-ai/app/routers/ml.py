import os
import pickle
import numpy as np
from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth import get_current_user

router = APIRouter()

MODEL_DIR = "ml_models"
os.makedirs(MODEL_DIR, exist_ok=True)
ANOMALY_MODEL_PATH = os.path.join(MODEL_DIR, "isolation_forest.pkl")
RISK_MODEL_PATH = os.path.join(MODEL_DIR, "xgboost_risk.pkl")

ANOMALY_FEATURES = ["Transaction Amount (INR)", "1h Velocity", "New Account Risk", "Cross-Border Exposure", "Odd-Hour Activity"]
RISK_FEATURES = ["KYC Periodic Gap", "NEFT/UPI Layering Velocity", "Offshore Counterparty Ratio", "PEP / Sanctions Proximity", "Prior STR Count", "High-Risk Jurisdiction"]


@router.get("/anomaly/detect", tags=["ML"])
def detect_anomaly(current_user: dict = Depends(get_current_user)):
    if not os.path.exists(ANOMALY_MODEL_PATH):
        raise HTTPException(status_code=400, detail="IsolationForest model not initialized.")
    with open(ANOMALY_MODEL_PATH, "rb") as f:
        model = pickle.load(f)

    np.random.seed(99)
    normal_samples = np.abs(np.random.randn(7, 5) * np.array([15000, 1.2, 120, 0.1, 0.15]) + np.array([25000, 2.0, 400, 0.05, 0.1]))
    suspect_samples = np.abs(np.random.randn(3, 5) * np.array([60000, 5.0, 10, 0.3, 0.2]) + np.array([260000, 19.0, 8, 0.90, 0.82]))
    samples = np.vstack([normal_samples, suspect_samples])

    preds = model.predict(samples)
    scores = model.score_samples(samples)
    results = []
    for i, (row, pred, score) in enumerate(zip(samples, preds, scores)):
        is_anom = bool(pred == -1)
        drivers = [
            {"feature": ANOMALY_FEATURES[0], "value": f"₹{int(row[0]):,}"},
            {"feature": ANOMALY_FEATURES[1], "value": f"{row[1]:.1f} tx/hr"},
            {"feature": ANOMALY_FEATURES[4], "value": f"{min(int(row[4]*100), 99)}% off-hours"},
        ]
        results.append({
            "transaction_id": f"TXN-IN-{4010 + i}",
            "is_anomaly": is_anom,
            "anomaly_score": float(round(score, 4)),
            "flag_reason": "High-velocity mule/structuring pattern detected" if is_anom else "Within normal baseline",
            "top_drivers": drivers
        })
    return {
        "detections": results,
        "total": len(results),
        "anomalies_found": int(sum(1 for r in results if r["is_anomaly"]))
    }


@router.get("/risk/score", tags=["ML"])
def score_risk(current_user: dict = Depends(get_current_user)):
    if not os.path.exists(RISK_MODEL_PATH):
        raise HTTPException(status_code=400, detail="XGBoost risk model not initialized.")
    with open(RISK_MODEL_PATH, "rb") as f:
        model = pickle.load(f)

    np.random.seed(55)
    samples = np.random.rand(6, 6)
    probs = model.predict_proba(samples)[:, 1]
    importances = model.feature_importances_

    entities = ["Apex FinServe NBFC", "NovaPay Aggregator Ltd", "Indus Retail Brokers", "Vanguard Credit Co-op", "Horizon InsureTech", "Metro Forex Services"]
    results = []
    for i, (row, prob) in enumerate(zip(samples, probs)):
        p = float(round(prob, 4))
        contributions = sorted(
            [{"feature": RISK_FEATURES[j], "impact": round(float(row[j] * importances[j]), 3)} for j in range(6)],
            key=lambda x: x["impact"],
            reverse=True
        )[:3]
        results.append({
            "entity_id": f"ENT-{200 + i}",
            "entity_name": entities[i],
            "risk_score": p,
            "risk_level": "HIGH" if p > 0.65 else ("MEDIUM" if p > 0.38 else "LOW"),
            "explainability": contributions
        })
    return {"risk_scores": results, "total": len(results)}
