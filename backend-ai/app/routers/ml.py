from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth import get_current_user
import numpy as np
import pickle
import os

router = APIRouter()

MODEL_DIR = "ml_models"
os.makedirs(MODEL_DIR, exist_ok=True)

ANOMALY_MODEL_PATH = os.path.join(MODEL_DIR, "isolation_forest.pkl")
RISK_MODEL_PATH    = os.path.join(MODEL_DIR, "xgboost_risk.pkl")


# ── helper: generate synthetic transaction data ──────────────────────────────
def _make_transaction_data(n=300):
    np.random.seed(42)
    normal = np.random.randn(n, 5) * np.array([1000, 0.5, 10, 1, 0.3])
    anomalies = np.random.randn(20, 5) * np.array([50000, 5, 100, 10, 3])
    return np.vstack([normal, anomalies])


# ── helper: generate synthetic risk data ─────────────────────────────────────
def _make_risk_data(n=300):
    np.random.seed(7)
    X = np.random.rand(n, 6)
    y = (X[:, 0] * 0.4 + X[:, 1] * 0.3 + X[:, 2] * 0.3 > 0.5).astype(int)
    return X, y


# ── POST /api/v1/ml/train/anomaly ─────────────────────────────────────────────
@router.post("/train/anomaly", tags=["ML"])
def train_anomaly(current_user: dict = Depends(get_current_user)):
    try:
        from sklearn.ensemble import IsolationForest
        X = _make_transaction_data()
        model = IsolationForest(contamination=0.06, random_state=42)
        model.fit(X)
        with open(ANOMALY_MODEL_PATH, "wb") as f:
            pickle.dump(model, f)
        return {
            "message": "Anomaly detection model trained successfully",
            "model": "IsolationForest",
            "samples_trained": int(X.shape[0]),
            "features": int(X.shape[1]),
            "model_path": ANOMALY_MODEL_PATH
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


# ── POST /api/v1/ml/train/risk ────────────────────────────────────────────────
@router.post("/train/risk", tags=["ML"])
def train_risk(current_user: dict = Depends(get_current_user)):
    try:
        from xgboost import XGBClassifier
        X, y = _make_risk_data()
        model = XGBClassifier(n_estimators=100, max_depth=4,
                              use_label_encoder=False,
                              eval_metric="logloss", random_state=42)
        model.fit(X, y)
        with open(RISK_MODEL_PATH, "wb") as f:
            pickle.dump(model, f)
        return {
            "message": "Risk scoring model trained successfully",
            "model": "XGBClassifier",
            "samples_trained": int(X.shape[0]),
            "features": int(X.shape[1]),
            "model_path": RISK_MODEL_PATH
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


# ── GET /api/v1/ml/anomaly/detect ─────────────────────────────────────────────
@router.get("/anomaly/detect", tags=["ML"])
def detect_anomaly(current_user: dict = Depends(get_current_user)):
    if not os.path.exists(ANOMALY_MODEL_PATH):
        raise HTTPException(status_code=400,
                            detail="Model not trained yet. POST /api/v1/ml/train/anomaly first.")
    with open(ANOMALY_MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    np.random.seed(99)
    sample = np.random.randn(10, 5) * np.array([1000, 0.5, 10, 1, 0.3])
    preds  = model.predict(sample)
    scores = model.score_samples(sample)
    results = []
    for i, (pred, score) in enumerate(zip(preds, scores)):
        results.append({
            "transaction_id": f"TXN{1000+i}",
            "is_anomaly": bool(pred == -1),
            "anomaly_score": float(round(score, 4))
        })
    return {"detections": results, "total": len(results),
            "anomalies_found": int(sum(1 for r in results if r["is_anomaly"]))}


# ── GET /api/v1/ml/risk/score ─────────────────────────────────────────────────
@router.get("/risk/score", tags=["ML"])
def score_risk(current_user: dict = Depends(get_current_user)):
    if not os.path.exists(RISK_MODEL_PATH):
        raise HTTPException(status_code=400,
                            detail="Model not trained yet. POST /api/v1/ml/train/risk first.")
    with open(RISK_MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    np.random.seed(55)
    sample = np.random.rand(5, 6)
    probs  = model.predict_proba(sample)[:, 1]
    results = []
    for i, prob in enumerate(probs):
        p = float(round(prob, 4))
        results.append({
            "entity_id": f"ENT{200+i}",
            "risk_score": p,
            "risk_level": "HIGH" if p > 0.7 else ("MEDIUM" if p > 0.4 else "LOW")
        })
    return {"risk_scores": results, "total": len(results)}
