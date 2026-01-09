from flask import Blueprint, request, jsonify
from database import SessionLocal
from middleware.auth import require_auth
from services.message_service import send_message
from services.behavior_service import log_message_event
from services.chat_service import mark_message_as_read
from websocket import socketio
from datetime import datetime

messages_bp = Blueprint('messages', __name__, url_prefix='/api/messages')


@messages_bp.route('/send', methods=['POST'])
@require_auth
def send_message_route(user):
    data = request.json
    db = SessionLocal()
    
    try:
        message = send_message(db, data['chat_id'], user.id, data['content'])
        
        # Log behavioral signals if provided
        behavioral_signals = data.get('behavioral_signals', {})
        if behavioral_signals:
            # Calculate response_time_ms (time from last incoming message to when message is sent)
            # This is calculated on the frontend as silence_gap_ms + typing duration
            # For now, we'll use silence_gap_ms as response_time_ms if provided
            # In a more sophisticated implementation, we'd track typing start/end separately
            response_time_ms = behavioral_signals.get('response_time_ms')
            if response_time_ms is None and behavioral_signals.get('silence_gap_ms') is not None:
                # Use silence_gap_ms as a proxy for response_time_ms
                # This represents time from last message to when user started responding
                response_time_ms = behavioral_signals.get('silence_gap_ms')
            
            # Find the draft text if draft was used/modified
            draft_text = None
            if behavioral_signals.get('draft_used') or behavioral_signals.get('draft_modified'):
                # Get the most recent draft for this chat
                from models.twin import TwinDraft
                from sqlalchemy import desc
                recent_draft = db.query(TwinDraft).filter(
                    and_(
                        TwinDraft.user_id == user.id,
                        TwinDraft.chat_id == data['chat_id']
                    )
                ).order_by(desc(TwinDraft.created_at)).first()
                
                if recent_draft:
                    draft_text = recent_draft.draft_text
            
            log_message_event(
                db=db,
                user_id=user.id,
                chat_id=data['chat_id'],
                message_id=message.id,
                character_count=behavioral_signals.get('character_count'),
                token_estimate=behavioral_signals.get('token_estimate'),
                response_time_ms=response_time_ms,
                edit_used=behavioral_signals.get('edit_used', False),
                draft_used=behavioral_signals.get('draft_used', False),
                draft_modified=behavioral_signals.get('draft_modified', False),
                draft_rejected=behavioral_signals.get('draft_rejected', False),
                silence_gap_ms=behavioral_signals.get('silence_gap_ms'),
                draft_text=draft_text
            )
        
        socketio.emit('message.sent', {
            'type': 'message.sent',
            'message': {
                'id': message.id,
                'chat_id': message.chat_id,
                'sender_id': message.sender_id,
                'content': message.content,
                'status': message.status.value,
                'created_at': message.created_at.isoformat()
            }
        }, room=data['chat_id'])
        
        return jsonify({
            'message': {
                'id': message.id,
                'chat_id': message.chat_id,
                'sender_id': message.sender_id,
                'content': message.content,
                'status': message.status.value,
                'created_at': message.created_at.isoformat()
            }
        }), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    finally:
        db.close()


@messages_bp.route('/<message_id>/mark-read', methods=['POST'])
@require_auth
def mark_message_read(message_id, user):
    """Mark a specific message (and all before it) as read"""
    db = SessionLocal()
    try:
        message = mark_message_as_read(db, message_id, user.id)
        
        # Emit WebSocket event to notify sender
        socketio.emit('message.read', {
            'type': 'message.read',
            'message_id': message_id,
            'chat_id': message.chat_id,
            'user_id': user.id
        }, room=message.chat_id)
        
        return jsonify({'success': True}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 404
    finally:
        db.close()

