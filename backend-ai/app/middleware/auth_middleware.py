from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from app.core.security import verify_token
from typing import List

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl='/api/v1/auth/login'
)

async def get_current_user(
    token: str = Depends(oauth2_scheme)
) -> dict:
    payload = verify_token(token)
    if not payload:
        raise HTTPException(
            status_code=401,
            detail='Invalid or expired token'
        )
    return payload

def require_roles(allowed_roles: List[str]):
    async def role_checker(
        user=Depends(get_current_user)
    ):
        if user.get('role') not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail='Access denied'
            )
        return user
    return role_checker

AdminOnly = Depends(require_roles(['super_admin']))
ComplianceAccess = Depends(require_roles(
    ['super_admin', 'compliance_head']
))
RiskAccess = Depends(require_roles(
    ['super_admin', 'compliance_head', 'risk_analyst']
))
