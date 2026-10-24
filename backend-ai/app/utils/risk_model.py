import numpy as np
import pandas as pd
import pickle
import os
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler

RISK_MODEL_PATH  = "ml_models/xgboost_risk.pkl"
RISK_SCALER_PATH = "ml_models/risk_scaler.pkl"


def generate_risk_training_data():
    np.random.seed(42)
    n = 500

    df = pd.DataFrame({
        "kyc_completion_rate": np.random.uniform(0.5, 1.0, n),
        "overdue_tasks":       np.random.randint(0, 20, n),
        "anomaly_count":       np.random.randint(0, 15, n),
        "circular_compliance": np.random.uniform(0.4, 1.0, n),
        "audit_score":         np.random.uniform(0.3, 1.0, n),
        "days_since_review":   np.random.randint(1, 365, n),
        "breach_history":      np.random.randint(0, 5, n),
        "staff_training":      np.random.uniform(0.3, 1.0, n)
    })

    df["high_risk"] = (
        (df["kyc_completion_rate"] < 0.7) |
        (df["overdue_tasks"]       > 10)  |
        (df["anomaly_count"]       > 8)   |
        (df["breach_history"]      > 2)
    ).astype(int)

    return df


def train_risk_model():
    os.makedirs("ml_models", exist_ok=True)
    df = generate_risk_training_data()

    features = [
        "kyc_completion_rate", "overdue_tasks",    "anomaly_count",
        "circular_compliance", "audit_score",       "days_since_review",
        "breach_history",      "staff_training"
    ]
    X = df[features].values
    y = df["high_risk"].values

    scaler   = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    model = XGBClassifier(
        n_estimators=100,
        max_depth=4,
        learning_rate=0.1,
        random_state=42,
        eval_metric="logloss"
    )
    model.fit(X_scaled, y)

    with open(RISK_MODEL_PATH,  "wb") as f: pickle.dump(model,  f)
    with open(RISK_SCALER_PATH, "wb") as f: pickle.dump(scaler, f)

    return "XGBoost risk model trained and saved successfully."


def predict_risk(org_data: dict) -> dict:
    if not os.path.exists(RISK_MODEL_PATH):
        train_risk_model()

    try:
        with open(RISK_MODEL_PATH,  "rb") as f: model  = pickle.load(f)
        with open(RISK_SCALER_PATH, "rb") as f: scaler = pickle.load(f)

        features = np.array([[
            float(org_data.get("kyc_completion_rate", 0.8)),
            float(org_data.get("overdue_tasks",       3)),
            float(org_data.get("anomaly_count",       2)),
            float(org_data.get("circular_compliance", 0.85)),
            float(org_data.get("audit_score",         0.75)),
            float(org_data.get("days_since_review",   30)),
            float(org_data.get("breach_history",      0)),
            float(org_data.get("staff_training",      0.9))
        ]])

        X_scaled   = scaler.transform(features)
        prob       = float(model.predict_proba(X_scaled)[0][1])
        risk_score = float(round(prob * 100, 1))

        shap_factors = [
            {"factor": "KYC Completion Rate",  "impact": float(round((1 - float(org_data.get("kyc_completion_rate", 0.8))) * 30, 1)), "direction": "negative"},
            {"factor": "Overdue Tasks",         "impact": float(round(float(org_data.get("overdue_tasks",   3))   * 1.5, 1)),          "direction": "negative"},
            {"factor": "Anomaly Count",         "impact": float(round(float(org_data.get("anomaly_count",   2))   * 2.0, 1)),          "direction": "negative"},
            {"factor": "Circular Compliance",   "impact": float(round(float(org_data.get("circular_compliance", 0.85)) * 20, 1)),      "direction": "positive"},
            {"factor": "Audit Score",           "impact": float(round(float(org_data.get("audit_score",     0.75)) * 15, 1)),          "direction": "positive"},
            {"factor": "Breach History",        "impact": float(round(float(org_data.get("breach_history",  0))   * 5,  1)),           "direction": "negative"},
        ]

        return {
            "risk_score":      float(risk_score),
            "risk_level":      str("HIGH" if risk_score > 70 else "MEDIUM" if risk_score > 40 else "LOW"),
            "probability":     float(round(prob, 3)),
            "shap_factors":    sorted(shap_factors, key=lambda x: x["impact"], reverse=True),
            "recommendation":  str(
                "Immediate action required — address overdue tasks and KYC gaps." if risk_score > 70
                else "Monitor closely — review anomalies and circular compliance."  if risk_score > 40
                else "Risk is under control — maintain current compliance standards."
            )
        }

    except Exception as e:
        return {
            "risk_score":     float(50.0),
            "risk_level":     "MEDIUM",
            "probability":    float(0.5),
            "shap_factors":   [],
            "recommendation": f"Scoring error: {str(e)}"
        }