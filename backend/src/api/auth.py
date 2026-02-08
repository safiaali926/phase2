from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import timedelta
from sqlmodel import Session
from ..database import get_session
from ..models.user import UserPublic, UserLogin, UserCreate
from ..utils.jwt_handler import create_access_token
from ..services.auth import register_user as register_user_service, authenticate_user
from ..middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

class UserResponse(BaseModel):
    success: bool
    user: UserPublic
    token: str

class ErrorResponse(BaseModel):
    error: str

class UserRegisterRequest(BaseModel):
    email: str
    password: str
    name: Optional[str] = None

class LogoutResponse(BaseModel):
    success: bool
    message: str

@router.post("/register", response_model=UserResponse)
def register_endpoint(user_data: UserRegisterRequest, session: Session = Depends(get_session)):
    """
    Register a new user account.
    """
    try:
        # Use the service function to register the user
        user_create = UserCreate(**user_data.model_dump())
        db_user = register_user_service(user_create, session)

        # Create access token
        token_data = {
            "sub": db_user.id,
            "email": db_user.email,
            "name": db_user.name,
            "user_id": db_user.id,
            "is_verified": db_user.is_verified
        }
        access_token = create_access_token(data=token_data)

        return UserResponse(success=True, user=db_user, token=access_token)
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))


@router.post("/login", response_model=UserResponse)
def login_endpoint(login_data: UserLogin, session: Session = Depends(get_session)):
    """
    Authenticate a user and return JWT token.
    """
    # Use the service function to authenticate the user
    user = authenticate_user(login_data.email, login_data.password, session)

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Create access token
    token_data = {
        "sub": user.id,
        "email": user.email,
        "name": user.name,
        "user_id": user.id,
        "is_verified": user.is_verified
    }
    access_token = create_access_token(data=token_data)

    return UserResponse(success=True, user=user, token=access_token)


@router.post("/refresh")
def refresh_token(current_user: UserPublic = Depends(get_current_user)):
    """
    Refresh the authentication token.
    """
    # Create new access token with the user's information
    token_data = {
        "sub": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "user_id": current_user.id,
        "is_verified": current_user.is_verified
    }
    access_token = create_access_token(data=token_data)

    return {"success": True, "token": access_token}


@router.post("/logout", response_model=LogoutResponse)
def logout_user():
    """
    Logout user and invalidate session.
    """
    # In a real implementation, you would add the token to a blacklist
    # or use some other mechanism to invalidate the token
    return LogoutResponse(success=True, message="Logged out successfully")