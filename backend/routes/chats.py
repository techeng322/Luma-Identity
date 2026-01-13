from flask import Blueprint, request, jsonify
from database import SessionLocal
from middleware.auth import require_auth
from services.chat_service import (
    get_user_chats, 
    create_chat, 
    get_chat_by_id, 
    get_chat_messages,
    mark_chat_as_read,
    mark_message_as_read
)
from websocket import socketio

chats_bp = Blueprint('chats', __name__, url_prefix='/api/chats')


@chats_bp.route('', methods=['GET'])
@require_auth
def get_chats(user):
    db = SessionLocal()
    try:
        chats = get_user_chats(db, user.id)
        result = []
        for chat in chats:
            chat_data = {
                'id': chat.id,
                'created_at': chat.created_at.isoformat(),
                'updated_at': chat.updated_at.isoformat() if chat.updated_at else chat.created_at.isoformat(),
                'last_message': getattr(chat, 'last_message', None),
                'unread_count': getattr(chat, 'unread_count', 0),
                'other_participant': getattr(chat, 'other_participant', None)
            }
            result.append(chat_data)
        return jsonify(result)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
    finally:
        db.close()


@chats_bp.route('', methods=['POST'])
@require_auth
def create_chat_route(user):
    data = request.json
    db = SessionLocal()
    
    try:
        # Support both participant_email (legacy) and participant_id (new)
        participant_id = data.get('participant_id')
        participant_email = data.get('participant_email')
        
        if participant_id:
            chat = create_chat(db, user.id, participant_id=participant_id)
        elif participant_email:
            chat = create_chat(db, user.id, participant_identifier=participant_email)
        else:
            return jsonify({'error': 'Either participant_id or participant_email must be provided'}), 400
        
        return jsonify({
            'id': chat.id,
            'created_at': chat.created_at.isoformat(),
            'updated_at': chat.updated_at.isoformat() if chat.updated_at else chat.created_at.isoformat()
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    finally:
        db.close()


@chats_bp.route('/<chat_id>', methods=['GET'])
@require_auth
def get_chat(chat_id, user):
    db = SessionLocal()
    try:
        chat = get_chat_by_id(db, chat_id, user.id)
        return jsonify({
            'id': chat.id,
            'created_at': chat.created_at.isoformat(),
            'updated_at': chat.updated_at.isoformat() if chat.updated_at else chat.created_at.isoformat()
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 404
    finally:
        db.close()


@chats_bp.route('/<chat_id>/messages', methods=['GET'])
@require_auth
def get_messages(chat_id, user):
    db = SessionLocal()
    try:
        messages = get_chat_messages(db, chat_id, user.id)
        result = []
        for msg in reversed(messages):
            message_data = {
                'id': msg.id,
                'chat_id': msg.chat_id,
                'sender_id': msg.sender_id,
                'content': msg.content,
                'status': msg.status.value,
                'is_read': getattr(msg, 'is_read', False),
                'created_at': msg.created_at.isoformat()
            }
            # Add file info if present
            if msg.file_url:
                message_data['file_url'] = msg.file_url
                message_data['file_name'] = msg.file_name
                message_data['file_type'] = msg.file_type
                message_data['file_size'] = msg.file_size
            result.append(message_data)
        return jsonify(result)
    except ValueError as e:
        return jsonify({'error': str(e)}), 404
    finally:
        db.close()


@chats_bp.route('/<chat_id>/mark-read', methods=['POST'])
@require_auth
def mark_chat_read(chat_id, user):
    """Mark all messages in a chat as read"""
    db = SessionLocal()
    try:
        latest_message = mark_chat_as_read(db, chat_id, user.id)
        
        # Emit WebSocket event to notify other participants
        if latest_message:
            socketio.emit('chat.read', {
                'type': 'chat.read',
                'chat_id': chat_id,
                'user_id': user.id,
                'last_read_message_id': latest_message.id
            }, room=chat_id)
        
        return jsonify({'success': True}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 404
    finally:
        db.close()

