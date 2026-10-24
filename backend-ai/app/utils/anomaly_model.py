import numpy as np
import pandas as pd
import pickle
import os
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from datetime import datetime

MODEL_PATH  = "ml_models/isolation_forest.pkl"
SCALER_PATH = "ml_models/scaler.pkl"


def generate_training_data():
    np.random.seed(42)
    n_normal  = 1000
    n_anomaly = 50

    normal = pd.DataFrame({
        "amount":        np.random.lognormal(mean=8,  sigma=1.5, size=n_normal),
        "hour":          np.random.randint(9,  18, size=n_normal),
        "day_of_week":   np.random.randint(0,  5,  size=n_normal),
        "frequency":     np.random.poisson(3,       size=n_normal),
        "cross_border":  np.random.binomial(1, 0.05, size=n_normal)
    })

    anomaly = pd.DataFrame({
        "amount":        np.random.lognormal(mean=13, sigma=2,   size=n_anomaly),
        "hour":          np.random.randint(0,  6,  size=n_anomaly),
        "day_of_week":   np.random.randint(5,  7,  size=n_anomaly),
        "frequency":     np.random.poisson(20,      size=n_anomaly),
        "cross_border":  np.random.binomial(1, 0.8, size=n_anomaly)
    })

    return pd.concat([normal, anomaly], ignore_index=True)


def train_model():
    os.makedirs("ml_models", exist_ok=True)
    df       = generate_training_data()
    features = ["amount", "hour", "day_of_week", "frequency", "cross_border"]
    X        = df[features].values

    scaler   = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    model = IsolationForest(
        n_estimators=100,
        contamination=0.05,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_scaled)

    with open(MODEL_PATH,  "wb") as f: pickle.dump(model,  f)
    with open(SCALER_PATH, "wb") as f: pickle.dump(scaler, f)

    return "IsolationForest model trained and saved successfully."


def predict_anomaly(transaction: dict) -> dict:
    if not os.path.exists(MODEL_PATH):
        train_model()

    try:
        with open(MODEL_PATH,  "rb") as f: model  = pickle.load(f)
        with open(SCALER_PATH, "rb") as f: scaler = pickle.load(f)

        amount       = float(transaction.get("amount",       10000))
        hour         = int(transaction.get("hour",           datetime.now().hour))
        day_of_week  = int(transaction.get("day_of_week",    datetime.now().weekday()))
        frequency    = int(transaction.get("frequency",      1))
        cross_border = int(transaction.get("cross_border",   0))

        X        = np.array([[amount, hour, day_of_week, frequency, cross_border]])
        X_scaled = scaler.transform(X)

        prediction    = int(model.predict(X_scaled)[0])
        raw_score     = float(model.score_samples(X_scaled)[0])
        anomaly_score = float(max(0.0, min(1.0, 1 - (raw_score + 0.5))))

        explanations = []
        if amount       > 500000: explanations.append("Very high transaction amount")
        if hour < 6 or hour > 22: explanations.append("Unusual transaction hour")
        if day_of_week  >= 5:     explanations.append("Weekend transaction")
        if frequency    > 10:     explanations.append("High transaction frequency")
        if cross_border:          explanations.append("Cross-border transaction")
        if not explanations:      explanations.append("Transaction appears normal")

        return {
            "anomaly_score": float(round(anomaly_score, 2)),
            "is_anomaly":    bool(prediction == -1),
            "risk_level":    str("HIGH" if anomaly_score > 0.7 else "MEDIUM" if anomaly_score > 0.4 else "LOW"),
            "explanations":  list(explanations)
        }

    except Exception as e:
        return {
            "anomaly_score": float(0.0),
            "is_anomaly":    False,
            "risk_level":    "LOW",
            "explanations":  [f"Scoring error: {str(e)}"]
        }


def score_all_transactions(transactions: list) -> list:
    results = []
    for t in transactions:
        score = predict_anomaly(t)
        results.append({
            "id":               int(t.get("id", 0)),
            "amount":           float(t.get("amount", 0)),
            "transaction_type": str(t.get("transaction_type", "")),
            "frequency":        int(t.get("frequency", 1)),
            "cross_border":     int(t.get("cross_border", 0)),
            "anomaly_score":    float(score["anomaly_score"]),
            "is_anomaly":       bool(score["is_anomaly"]),
            "risk_level":       str(score["risk_level"]),
            "explanations":     list(score["explanations"])
        })
    return results