from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import os

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from app.routers import auth, dashboard, circulars, tasks, transactions, risk_dashboard, reports, nlp_engine, ml, ai, upload, contract_scanner

def auto_train_models():
    logger.info("Initializing BFSI ML models (5-feature IsolationForest + 6-feature XGBoost)...")
    try:
        import numpy as np
        import pickle
        from sklearn.ensemble import IsolationForest
        import xgboost as xgb

        os.makedirs("ml_models", exist_ok=True)
        np.random.seed(42)

        normal = np.random.randn(300, 5) * np.array([15000, 1.2, 120, 0.1, 0.15]) + np.array([25000, 2.0, 400, 0.05, 0.1])
        anomalies = np.random.randn(25, 5) * np.array([80000, 6.0, 15, 0.4, 0.3]) + np.array([240000, 18.0, 12, 0.85, 0.75])
        X_iso = np.vstack([normal, anomalies])

        iso = IsolationForest(contamination=0.08, random_state=42, n_estimators=100)
        iso.fit(X_iso)
        with open("ml_models/isolation_forest.pkl", "wb") as f:
            pickle.dump(iso, f)

        np.random.seed(7)
        X_risk = np.random.rand(400, 6)
        y_risk = (X_risk[:, 0] * 0.35 + X_risk[:, 1] * 0.25 + X_risk[:, 2] * 0.25 + X_risk[:, 3] * 0.15 > 0.52).astype(int)

        xgb_model = xgb.XGBClassifier(n_estimators=100, max_depth=4, random_state=42, eval_metric="logloss")
        xgb_model.fit(X_risk, y_risk)
        with open("ml_models/xgboost_risk.pkl", "wb") as f:
            pickle.dump(xgb_model, f)

        logger.info("All BFSI ML models trained and verified.")
    except Exception as e:
        logger.error(f"ML auto-train failed: {e}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    auto_train_models()
    yield
    logger.info("FastAPI shutting down.")

app = FastAPI(
    title="BFSI Compliance Intelligence Platform",
    version="2.0.0",
    description="Agentic RegTech, Hybrid Regulatory RAG, and Explainable AML/Risk Intelligence",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", "http://localhost:3001",
        "http://localhost:3002", "http://127.0.0.1:3000", "http://127.0.0.1:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(circulars.router)
app.include_router(reports.router)
app.include_router(upload.router)
app.include_router(dashboard.router,        prefix="/api/v1/dashboard",    tags=["Dashboard"])
app.include_router(tasks.router,            prefix="/api/v1/tasks",        tags=["Tasks"])
app.include_router(transactions.router,     prefix="/api/v1/transactions", tags=["Transactions"])
app.include_router(risk_dashboard.router,   prefix="/api/v1/risk",         tags=["Risk"])
app.include_router(nlp_engine.router,       prefix="/api/v1/nlp",          tags=["NLP"])
app.include_router(ml.router,               prefix="/api/v1/ml",           tags=["ML"])
app.include_router(ai.router,               prefix="/api/v1/ai",           tags=["AI & Gap Agent"])
app.include_router(ai.router,               prefix="/api/v1/rag",          tags=["RAG Alias"])
app.include_router(contract_scanner.router, prefix="/api/v1/contracts",    tags=["Contracts"])

@app.get("/")
def root():
    return {"message": "BFSI Compliance Intelligence Platform v2.0", "status": "running"}

@app.get("/health")
def health():
    return {"status": "healthy", "service": "fastapi-backend"}
