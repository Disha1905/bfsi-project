from fastapi import Request, HTTPException
from app.core.database import redis_client

async def rate_limit(request: Request, call_next):
    client_ip = request.client.host
    key = f'rate_limit:{client_ip}'
    current = redis_client.incr(key)
    if current == 1:
        redis_client.expire(key, 60)
    if current > 100:
        raise HTTPException(
            status_code=429,
            detail='Too many requests'
        )
    return await call_next(request)
