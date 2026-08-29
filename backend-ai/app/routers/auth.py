from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import (
    hash_password, verify_password,
    create_access_token, create_refresh_token, blacklist_token
)
from app.models.postgres.user import User
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix='/api/v1/auth', tags=['Auth'])

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    organization_name: str

@router.post('/register')
async def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db)
):
    existing = db.query(User).filter(
        User.email == payload.email
    ).first()
    if existing:
        raise HTTPException(400, 'Email already registered')
    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password)
    )
    db.add(user)
    db.commit()
    return {'message': 'Registration successful'}

@router.post('/login')
async def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == form.username
    ).first()
    if not user or not verify_password(
        form.password, user.password_hash
    ):
        raise HTTPException(401, 'Invalid credentials')
    token_data = {'sub': str(user.id), 'role': user.role}
    return {
        'access_token': create_access_token(token_data),
        'refresh_token': create_refresh_token(
            token_data, str(user.id)
        ),
        'token_type': 'bearer'
    }

@router.post('/logout')
async def logout(token: str):
    blacklist_token(token)
    return {'message': 'Logged out'}
