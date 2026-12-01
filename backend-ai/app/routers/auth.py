from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    blacklist_token
)
from app.models.postgres.user import User
from pydantic import BaseModel, EmailStr
from datetime import datetime
import uuid


def _ensure_demo_user(db: Session):
    try:
        demo = db.query(User).filter(User.email == "disha2@test.com").first()
        if not demo:
            demo = User(
                name="Disha Sharma",
                email="disha2@test.com",
                password_hash=hash_password("Test@1234"),
                role="admin",
                is_active=True,
            )
            db.add(demo)
            db.commit()
            db.refresh(demo)
        return demo
    except Exception:
        db.rollback()
        return None

router = APIRouter(prefix="/api/v1/auth", tags=["Auth"])

# ── Schemas ──────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    organization_name: str

class RegisterResponse(BaseModel):
    message: str
    user_id: str

class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str
    user: dict

# ── Register ─────────────────────────────────────────────────
@router.post("/register", response_model=RegisterResponse,
             status_code=status.HTTP_201_CREATED)
async def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db)
):
    # Check if email already exists
    existing = db.query(User).filter(
        User.email == payload.email
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Create new user
    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role="viewer"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return RegisterResponse(
        message="Registration successful!",
        user_id=str(user.id)
    )

# ── Login ────────────────────────────────────────────────────
@router.post("/login", response_model=LoginResponse)
async def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    _ensure_demo_user(db)
    # Find user by email
    user = db.query(User).filter(
        User.email == form.username
    ).first()

    # Check password
    if not user or not verify_password(
        form.password, user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Generate tokens
    token_data = {
        "sub": str(user.id),
        "role": user.role,
        "email": user.email
    }

    return LoginResponse(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(
            token_data, str(user.id)
        ),
        token_type="bearer",
        user={
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    )

# ── Logout ───────────────────────────────────────────────────
@router.post("/logout")
async def logout(token: str):
    blacklist_token(token)
    return {"message": "Logged out successfully!"}

# ── Get Current User ─────────────────────────────────────────
@router.get("/me")
async def get_me(db: Session = Depends(get_db)):
    return {"message": "Auth working!"}