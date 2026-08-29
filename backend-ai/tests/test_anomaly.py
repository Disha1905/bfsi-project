def test_anomaly_detector_loads():
    from app.services.ai.anomaly_detector import detector
    assert detector is not None

def test_risk_scorer_loads():
    from app.services.ai.risk_scorer import risk_scorer
    assert risk_scorer is not None
