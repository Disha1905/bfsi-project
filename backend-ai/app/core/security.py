from datetime import datetime, timedelta
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.core.config import settings
from app.core.database import redis_client

pwd_context = CryptContext(
    schemes=['bcrypt'], deprecated='auto'
)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    payload = data.copy()
    payload['exp'] = datetime.utcnow() + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    return jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )

def create_refresh_token(data: dict, user_id: str) -> str:
    payload = data.copy()
    expire = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload['exp'] = datetime.utcnow() + expire
    token = jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )
    redis_client.setex(
        f'refresh:{user_id}',
        int(expire.total_seconds()),
        token
    )
    return token

def verify_token(token: str):
    if redis_client.exists(f'blacklist:{token}'):
        return None
    try:
        return jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM]
        )
    except JWTError:
        return None

def blacklist_token(token: str):
    redis_client.setex(f'blacklist:{token}', 900, '1')
