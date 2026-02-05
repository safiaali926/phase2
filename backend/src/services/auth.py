from sqlmodel import Session, select
from typing import Optional
from ..models.user import User, UserCreate
from passlib.context import CryptContext
from datetime import datetime

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def register_user(user_create: UserCreate, session: Session) -> User:
    """
    Register a new user account.

    Args:
        user_create: User creation data including email, password, and optional name
        session: Database session

    Returns:
        The created User object

    Raises:
        ValueError: If user already exists
    """
    # Check if user already exists
    existing_user = session.exec(
        select(User).where(User.email == user_create.email)
    ).first()

    if existing_user:
        raise ValueError("User already exists")

    # Hash the password
    hashed_password = get_password_hash(user_create.password)

    # Create new user
    db_user = User(
        email=user_create.email,
        name=user_create.name,
        hashed_password=hashed_password
    )

    session.add(db_user)
    session.commit()
    session.refresh(db_user)

    return db_user

def authenticate_user(email: str, password: str, session: Session) -> Optional[User]:
    """
    Authenticate a user with email and password.

    Args:
        email: User's email address
        password: User's plain text password
        session: Database session

    Returns:
        User object if authentication successful, None otherwise
    """
    # Find user by email
    user = session.exec(select(User).where(User.email == email)).first()

    if not user:
        return None

    # Verify password
    if not verify_password(password, user.hashed_password):
        return None

    return user

def get_user_by_email(email: str, session: Session) -> Optional[User]:
    """
    Get a user by their email address.

    Args:
        email: User's email address
        session: Database session

    Returns:
        User object if found, None otherwise
    """
    user = session.exec(select(User).where(User.email == email)).first()
    return user

def get_user_by_id(user_id: str, session: Session) -> Optional[User]:
    """
    Get a user by their ID.

    Args:
        user_id: User's ID
        session: Database session

    Returns:
        User object if found, None otherwise
    """
    user = session.get(User, user_id)
    return user