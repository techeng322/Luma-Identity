from routes.auth import auth_bp
from routes.users import users_bp
from routes.chats import chats_bp
from routes.messages import messages_bp
from routes.twin import twin_bp, identity_bp

__all__ = ['auth_bp', 'users_bp', 'chats_bp', 'messages_bp', 'twin_bp', 'identity_bp']

