from sqlalchemy.orm import Session
from models.user import User
from utils.auth import hash_password, verify_password, create_access_token, create_refresh_token


def register_user(db: Session, email: str, password: str, display_name: str, phone_number: str = None) -> User:
    if db.query(User).filter(User.email == email).first():
        raise ValueError('Email already registered')
    
    user = User(
        email=email,
        password_hash=hash_password(password),
        display_name=display_name,
        phone_number=phone_number
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise ValueError('Invalid credentials')
    return user


def get_user_by_id(db: Session, user_id: str) -> User:
    return db.query(User).filter(User.id == user_id).first()

