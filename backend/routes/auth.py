from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from datetime import datetime
from passlib.context import CryptContext
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from db import get_session, SessionDep
from models import User
from dependencies import create_access_token, get_current_user, TokenData
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class LoginCredentials(BaseModel):
    email: str
    password: str

class SignupData(BaseModel):
    email: str
    username: str
    password: str

class UserProfile(BaseModel):
    id: int
    email: str
    username: str
    created_at: datetime
    updated_at: datetime

class AuthResponse(BaseModel):
    success: bool
    user: Optional[UserProfile] = None
    token: Optional[str] = None
    error: Optional[str] = None

class UpdateProfileData(BaseModel):
    email: Optional[str] = None
    username: Optional[str] = None

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    # Truncate password to 72 bytes to comply with bcrypt limits
    truncated_password = password[:72] if len(password) > 72 else password
    return pwd_context.hash(truncated_password)

@router.post("/auth/login", response_model=AuthResponse)
def login(credentials: LoginCredentials, session: Session = Depends(get_session)):
    """
    Authenticate user and return JWT token.
    """
    # Find user by email
    statement = select(User).where(User.email == credentials.email)
    user = session.exec(statement).first()

    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create JWT token
    token_data = {
        "sub": user.email,
        "user_id": user.id
    }
    token = create_access_token(data=token_data)

    return AuthResponse(
        success=True,
        user=UserProfile(
            id=user.id,
            email=user.email,
            username=user.username,
            created_at=user.created_at,
            updated_at=user.updated_at
        ),
        token=token
    )


@router.post("/auth/signup", response_model=AuthResponse)
def signup(signup_data: SignupData, session: Session = Depends(get_session)):
    """
    Register a new user and return JWT token.
    """
    # Check if user already exists
    statement = select(User).where((User.email == signup_data.email) | (User.username == signup_data.username))
    existing_user = session.exec(statement).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email or username already registered"
        )

    # Hash password
    password_hash = get_password_hash(signup_data.password)

    # Create new user
    user = User(
        email=signup_data.email,
        username=signup_data.username,
        password_hash=password_hash
    )

    session.add(user)
    session.commit()
    session.refresh(user)

    # Create JWT token
    token_data = {
        "sub": user.email,
        "user_id": user.id
    }
    token = create_access_token(data=token_data)

    return AuthResponse(
        success=True,
        user=UserProfile(
            id=user.id,
            email=user.email,
            username=user.username,
            created_at=user.created_at,
            updated_at=user.updated_at
        ),
        token=token
    )


@router.post("/auth/logout")
def logout():
    """
    Logout endpoint (client-side token removal is sufficient for JWT).
    """
    return {"success": True, "message": "Logged out successfully"}


@router.get("/profile", response_model=AuthResponse)
def get_profile(current_user: TokenData = Depends(get_current_user), session: Session = Depends(get_session)):
    """
    Get current user's profile.
    """
    # Get the actual user from the database using the user_id from the JWT
    statement = select(User).where(User.id == current_user.user_id)
    user = session.exec(statement).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return AuthResponse(
        success=True,
        user=UserProfile(
            id=user.id,
            email=user.email,
            username=user.username,
            created_at=user.created_at,
            updated_at=user.updated_at
        )
    )


@router.put("/profile", response_model=AuthResponse)
def update_profile(userData: UpdateProfileData, current_user: TokenData = Depends(get_current_user), session: Session = Depends(get_session)):
    """
    Update current user's profile.
    """
    # Get the actual user from the database using the user_id from the JWT
    statement = select(User).where(User.id == current_user.user_id)
    user = session.exec(statement).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if the new email or username is already taken by another user
    if userData.email and userData.email != user.email:
        email_check_statement = select(User).where(User.email == userData.email)
        existing_user = session.exec(email_check_statement).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already taken"
            )
        user.email = userData.email

    if userData.username and userData.username != user.username:
        username_check_statement = select(User).where(User.username == userData.username)
        existing_user = session.exec(username_check_statement).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already taken"
            )
        user.username = userData.username

    user.updated_at = datetime.utcnow()
    session.add(user)
    session.commit()
    session.refresh(user)

    return AuthResponse(
        success=True,
        user=UserProfile(
            id=user.id,
            email=user.email,
            username=user.username,
            created_at=user.created_at,
            updated_at=user.updated_at
        )
    )