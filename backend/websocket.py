from flask_socketio import SocketIO, emit, join_room, leave_room
from flask import request
from utils.auth import decode_token
from database import SessionLocal
from models.chat import ChatParticipant
from models.user import User

from config import Config

socketio = SocketIO(
    cors_allowed_origins=Config.CORS_ORIGINS,
    cors_credentials=True
)


def get_user_from_token():
    token = request.cookies.get('access_token') or request.args.get('token')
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


@socketio.on('connect')
def handle_connect(auth):
    user = get_user_from_token()
    if not user:
        return False
    
    db = SessionLocal()
    try:
        chats = db.query(ChatParticipant.chat_id).filter(
            ChatParticipant.user_id == user.id
        ).all()
        
        for (chat_id,) in chats:
            join_room(chat_id)
    finally:
        db.close()
    
    return True


@socketio.on('disconnect')
def handle_disconnect():
    pass


@socketio.on('message.received')
def handle_message_received(data):
    socketio.emit('message.received', {
        'type': 'message.received',
        'message': data.get('message')
    }, room=data.get('chat_id'))

