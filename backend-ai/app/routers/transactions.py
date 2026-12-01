from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user
import random

router = APIRouter()

random.seed(42)

def _make_transactions():
    entities = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Bank', 'Yes Bank', 'PNB', 'BOB']
    txn_types = ['RTGS', 'NEFT', 'IMPS', 'UPI', 'SWIFT', 'ACH']
    txns = []
    for i in range(1, 21):
        amount = random.choice([
            random.randint(10000, 500000),
            random.randint(5000000, 50000000) if i in [3, 7, 14, 19] else random.randint(10000, 500000)
        ])
        score = round(random.uniform(-0.8, 0.2), 4)
        is_anomaly = score < -0.3 or amount > 5000000
        txns.append({
            'transaction_id': f'TXN{1000+i}',
            'amount': amount,
            'currency': 'INR',
            'entity': random.choice(entities),
            'type': random.choice(txn_types),
            'date': f'2026-10-{str(i).zfill(2)}',
            'anomaly_score': score,
            'is_anomaly': bool(is_anomaly),
            'risk_level': 'HIGH' if is_anomaly else ('MEDIUM' if score < 0 else 'LOW'),
            'status': 'FLAGGED' if is_anomaly else 'NORMAL'
        })
    return txns

TRANSACTIONS = _make_transactions()

@router.get('/scored')
def get_scored_transactions(current_user: dict = Depends(get_current_user)):
    anomalies = [t for t in TRANSACTIONS if t['is_anomaly']]
    return {
        'transactions': TRANSACTIONS,
        'total': len(TRANSACTIONS),
        'anomalies': len(anomalies),
        'safe': len(TRANSACTIONS) - len(anomalies)
    }

@router.get('')
def get_transactions(current_user: dict = Depends(get_current_user)):
    return {'transactions': TRANSACTIONS, 'total': len(TRANSACTIONS)}
