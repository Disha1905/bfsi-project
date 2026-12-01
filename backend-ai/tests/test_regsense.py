import numpy as np
from sklearn.ensemble import IsolationForest
import xgboost as xgb
from app.routers.circulars import _clean_html
from app.utils.rag_engine import RAGEngine

def test_html_rss_sanitizer():
    raw = '<table class="td"><tr><td><p>RBI/DOR/2026-27/319</p></td></tr></table>'
    cleaned = _clean_html(raw)
    assert '<table' not in cleaned and 'RBI/DOR/2026-27/319' in cleaned

def test_rag_grounded_retrieval():
    engine = RAGEngine()
    res = engine.query('What is the periodic KYC timeline for high-risk customers?')
    assert res['grounded'] is True
    assert len(res['citations']) >= 1

def test_isolation_forest_anomaly_scoring():
    rng = np.random.default_rng(42)
    X = rng.normal(loc=10000, scale=1500, size=(80, 5))
    clf = IsolationForest(contamination=0.05, random_state=42).fit(X)
    outlier = np.array([[950000, 25, 2, 0.95, 0.9]])
    preds = clf.predict(outlier)
    assert preds[0] == -1
