from app.core.database import redis_client

def cache_set(key: str, value: str, ttl: int = 3600):
    redis_client.setex(key, ttl, value)

def cache_get(key: str):
    return redis_client.get(key)

def cache_delete(key: str):
    redis_client.delete(key)
