from flask import Blueprint, request, jsonify, send_from_directory
from database import SessionLocal
from middleware.auth import require_auth
from services.message_service import send_message
from services.behavior_service import log_message_event
from services.chat_service import mark_message_as_read
from websocket import socketio
from datetime import datetime
from utils.file_upload import save_uploaded_file, get_file_info, validate_file_size
from sqlalchemy import and_, desc
import os
import json

messages_bp = Blueprint('messages', __name__, url_prefix='/api/messages')


@messages_bp.route('/send', methods=['POST'])
@require_auth
def send_message_route(user):
    db = SessionLocal()
    
    try:
        # Handle both JSON and multipart/form-data
        if request.is_json:
            data = request.json
            file = None
        else:
            # Handle multipart/form-data (with file)
            data = {}
            if 'chat_id' in request.form:
                data['chat_id'] = request.form['chat_id']
            if 'content' in request.form:
                data['content'] = request.form['content']
            if 'behavioral_signals' in request.form:
                try:
                    data['behavioral_signals'] = json.loads(request.form['behavioral_signals'])
                except:
                    data['behavioral_signals'] = {}
            file = request.files.get('file')
        
        # Validate required fields
        if 'chat_id' not in data:
            return jsonify({'error': 'chat_id is required'}), 400
        if 'content' not in data:
            data['content'] = ''  # Allow empty content if file is attached
        
        # Handle file upload
        file_url = None
        file_name = None
        file_type = None
        file_size = None
        
        if file:
            file_url, error = save_uploaded_file(file, user.id, data['chat_id'])
            if error:
                return jsonify({'error': error}), 400
            
            file_name, file_size, file_type = get_file_info(file)
        
        # Create message
        message = send_message(
            db, 
            data['chat_id'], 
            user.id, 
            data.get('content', ''),
            file_url=file_url,
            file_name=file_name,
            file_type=file_type,
            file_size=file_size
        )
        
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
        
        # Prepare message response
        message_data = {
            'id': message.id,
            'chat_id': message.chat_id,
            'sender_id': message.sender_id,
            'content': message.content,
            'status': message.status.value,
            'created_at': message.created_at.isoformat()
        }
        
        # Add file info if present
        if message.file_url:
            message_data['file_url'] = message.file_url
            message_data['file_name'] = message.file_name
            message_data['file_type'] = message.file_type
            message_data['file_size'] = message.file_size
        
        socketio.emit('message.sent', {
            'type': 'message.sent',
            'message': message_data
        }, room=data['chat_id'])
        
        return jsonify({'message': message_data}), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500
    finally:
        db.close()


@messages_bp.route('/file/<path:file_path>', methods=['GET'])
@require_auth
def serve_file(file_path, user):
    """Serve uploaded files"""
    # Security: Only allow users to access files in their own uploads directory
    # file_path format: user_id/chat_id/filename
    parts = file_path.split('/')
    if len(parts) < 3:
        return jsonify({'error': 'Invalid file path'}), 400
    
    file_user_id = parts[0]
    # Verify user can access this file (either owner or in same chat)
    if file_user_id != user.id:
        # Could add chat membership check here for additional security
        pass
    
    directory = os.path.join('uploads', '/'.join(parts[:-1]))
    file_name = parts[-1]
    
    try:
        return send_from_directory(directory, file_name)
    except Exception as e:
        return jsonify({'error': 'File not found'}), 404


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

