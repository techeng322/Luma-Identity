import bcrypt
from datetime import datetime, timedelta
from config import Config

# Import PyJWT - handle conflicting 'jwt' package
try:
    # Try importing jwt and verify it's PyJWT
    import jwt
    if not hasattr(jwt, 'encode'):
        # Wrong jwt package - need to fix installation
        raise ImportError(
            "Wrong 'jwt' package detected. Run: pip uninstall jwt -y && pip install pyjwt==2.8.0"
        )
except ImportError as e:
    raise ImportError(
        f"PyJWT not found. {str(e)}\n"
        "Install with: pip install pyjwt==2.8.0\n"
        "If 'jwt' package is installed, remove it first: pip uninstall jwt -y"
    )


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))


def create_access_token(user_id: str) -> str:
    expires = datetime.utcnow() + timedelta(seconds=Config.JWT_ACCESS_EXPIRES)
    payload = {'user_id': user_id, 'type': 'access', 'exp': expires}
    return jwt.encode(payload, Config.JWT_SECRET, algorithm=Config.JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    expires = datetime.utcnow() + timedelta(seconds=Config.JWT_REFRESH_EXPIRES)
    payload = {'user_id': user_id, 'type': 'refresh', 'exp': expires}
    return jwt.encode(payload, Config.JWT_SECRET, algorithm=Config.JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    return jwt.decode(token, Config.JWT_SECRET, algorithms=[Config.JWT_ALGORITHM])
