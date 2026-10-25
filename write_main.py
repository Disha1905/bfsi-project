content = """from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import os

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from app.routers import auth
from app.routers import dashboard
from app.routers import circulars
from app.routers import tasks
from app.routers import transactions
from app.routers import risk_dashboard
from app.routers import reports
from app.routers import nlp_engine
from app.routers import ml
from app.routers import rag
from app.routers import upload

def auto_train_models():
    logger.info('Auto-training ML models on startup...')
    try:
        import numpy as np
        import pickle
        os.makedirs('ml_models', exist_ok=True)
        from sklearn.ensemble import IsolationForest
        np.random.seed(42)
        X_normal  = np.random.randn(270, 4) * np.array([5000,  2, 10, 1])  + np.array([50000,   5, 30, 0.5])
        X_anomaly = np.random.randn(30,  4) * np.array([20000, 8, 40, 2]) + np.array([200000, 20, 80, 3.0])
        X = np.vstack([X_normal, X_anomaly])
        iso = IsolationForest(contamination=0.1, random_state=42, n_estimators=100)
        iso.fit(X)
        with open('ml_models/isolation_forest.pkl', 'wb') as f:
            pickle.dump(iso, f)
        logger.info('IsolationForest trained and saved.')
        import xgboost as xgb
        np.random.seed(42)
        X_risk = np.random.randn(300, 6)
        y_risk = (X_risk[:, 0] + X_risk[:, 1] * 0.5 + np.random.randn(300) * 0.3 > 0.5).astype(int)
        model = xgb.XGBClassifier(n_estimators=100, max_depth=4, random_state=42, eval_metric='logloss', use_label_encoder=False)
        model.fit(X_risk, y_risk)
        with open('ml_models/xgboost_risk.pkl', 'wb') as f:
            pickle.dump(model, f)
        logger.info('XGBoost trained and saved.')
        logger.info('All ML models ready.')
    except Exception as e:
        logger.error('ML auto-train failed: ' + str(e))

@asynccontextmanager
async def lifespan(app: FastAPI):
    auto_train_models()
    yield
    logger.info('FastAPI shutting down.')

app = FastAPI(
    title='BFSI Compliance Intelligence Platform',
    version='1.0.0',
    description='AI-powered compliance platform for BFSI',
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://localhost:3003',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3001',
        'http://127.0.0.1:3002',
    ],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(auth.router)
app.include_router(circulars.router)
app.include_router(reports.router)
app.include_router(upload.router)
app.include_router(dashboard.router,      prefix='/api/v1/dashboard',    tags=['Dashboard'])
app.include_router(tasks.router,          prefix='/api/v1/tasks',        tags=['Tasks'])
app.include_router(transactions.router,   prefix='/api/v1/transactions', tags=['Transactions'])
app.include_router(risk_dashboard.router, prefix='/api/v1/risk',         tags=['Risk'])
app.include_router(nlp_engine.router,     prefix='/api/v1/nlp',          tags=['NLP'])
app.include_router(ml.router,             prefix='/api/v1/ml',           tags=['ML'])
app.include_router(rag.router,            prefix='/api/v1/rag',          tags=['RAG'])

@app.get('/')
def root():
    return {'message': 'BFSI Compliance Intelligence Platform', 'version': '1.0.0', 'status': 'running'}

@app.get('/health')
def health():
    return {'status': 'healthy', 'service': 'fastapi-backend'}
"""

import os
target = os.path.join(os.path.dirname(__file__), 'backend-ai', 'app', 'main.py')
with open(target, 'w', encoding='utf-8') as f:
    f.write(content)
print('SUCCESS: main.py written to', target)

with open(target, encoding='utf-8') as f:
    lines = f.readlines()
print('Total lines:', len(lines))
print('Line 10:', lines[9].strip())
print('Line 11:', lines[10].strip())
