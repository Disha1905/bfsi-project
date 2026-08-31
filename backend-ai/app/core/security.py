from datetime import datetime, timedelta
from jose import jwt, JWTError
import bcrypt
from app.core.config import settings
from app.core.database import redis_client

# ── Password Hashing ─────────────────────────────────────────
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(
        plain.encode('utf-8'),
        hashed.encode('utf-8')
    )

# ── Token Generation ─────────────────────────────────────────
def create_access_token(data: dict) -> str:
    payload = data.copy()
    payload['exp'] = datetime.utcnow() + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload['type'] = 'access'
    return jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )

def create_refresh_token(data: dict, user_id: str) -> str:
    payload = data.copy()
    expire = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload['exp'] = datetime.utcnow() + expire
    payload['type'] = 'refresh'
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

# ── Token Verification ────────────────────────────────────────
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

# ── Token Blacklist (Logout) ──────────────────────────────────
def blacklist_token(token: str):
    redis_client.setex(
        f'blacklist:{token}',
        900,
        '1'
    )