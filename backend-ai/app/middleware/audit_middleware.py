from fastapi import Request
from app.core.database import mongo_db
from datetime import datetime

audit_collection = mongo_db['audit_logs']

async def log_action(request: Request, call_next):
    response = await call_next(request)
    if request.method in ['POST', 'PUT', 'DELETE']:
        audit_collection.insert_one({
            'method': request.method,
            'path': str(request.url.path),
            'timestamp': datetime.utcnow(),
            'status_code': response.status_code
        })
    return response
