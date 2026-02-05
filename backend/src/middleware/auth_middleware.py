from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Dict, Optional
from ..utils.jwt_handler import verify_token
from ..models.user import UserPublic
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> UserPublic:
    """
    Get the current authenticated user from the JWT token in the Authorization header.

    Args:
        credentials: HTTP authorization credentials from the Authorization header

    Returns:
        UserPublic object with user information

    Raises:
        HTTPException: If token is invalid, expired, or user doesn't exist
    """
    token = credentials.credentials

    # Verify the token
    payload = verify_token(token)

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Extract user information from token
    user_id = payload.get("sub")
    email = payload.get("email")
    name = payload.get("name")

    if user_id is None or email is None:
        raise HTTPException(
            status_code=401,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create a UserPublic object with the extracted information
    user = UserPublic(
        id=user_id,
        email=email,
        name=name or "",
        created_at=payload.get("created_at", ""),
        updated_at=payload.get("updated_at", ""),
        is_verified=payload.get("is_verified", False)
    )

    return user

def verify_jwt_token(token: str) -> Optional[Dict]:
    """
    Verify a JWT token and return the payload if valid.

    Args:
        token: JWT token to verify

    Returns:
        Token payload if valid, None if invalid
    """
    return verify_token(token)

def get_optional_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Optional[UserPublic]:
    """
    Get the current user if authenticated, or None if not.
    This is used for endpoints that work for both authenticated and unauthenticated users.

    Args:
        credentials: HTTP authorization credentials from the Authorization header

    Returns:
        UserPublic object if authenticated, None if not
    """
    try:
        token = credentials.credentials
        payload = verify_token(token)

        if payload is None:
            return None

        user_id = payload.get("sub")
        email = payload.get("email")
        name = payload.get("name")

        if user_id is None or email is None:
            return None

        user = UserPublic(
            id=user_id,
            email=email,
            name=name or "",
            created_at=payload.get("created_at", ""),
            updated_at=payload.get("updated_at", ""),
            is_verified=payload.get("is_verified", False)
        )

        return user
    except:
        # If there's any error extracting user info, return None
        return None