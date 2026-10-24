from fastapi import APIRouter, Depends
import psycopg2
import os
from app.utils.auth import get_current_user
from datetime import datetime

router = APIRouter()

def get_db():
    return psycopg2.connect(os.getenv('DATABASE_URL'))

@router.get('')
def get_audit_logs(user=Depends(get_current_user)):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT id, action, resource_type, resource_id, user_id, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 50')
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [
            {
                'id': r[0], 'action': r[1], 'resource_type': r[2],
                'resource_id': str(r[3]), 'user_id': str(r[4]),
                'created_at': r[5].isoformat() if r[5] else None
            }
            for r in rows
        ]
    except Exception as e:
        return []
