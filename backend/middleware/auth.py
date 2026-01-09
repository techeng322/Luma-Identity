from functools import wraps
from flask import request, jsonify
from utils.auth import decode_token
from models.user import User
from database import SessionLocal


def get_current_user():
    token = request.cookies.get('access_token')
    if not token:
        return None
    
    try:
        payload = decode_token(token)
        if payload.get('type') != 'access':
            return None
        
        db = SessionLocal()
        user = db.query(User).filter(User.id == payload['user_id']).first()
        db.close()
        return user
    except Exception:
        return None


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({'error': 'Unauthorized'}), 401
        return f(user=user, *args, **kwargs)
    return decorated

