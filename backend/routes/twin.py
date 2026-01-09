from flask import Blueprint, request, jsonify
from database import SessionLocal
from middleware.auth import require_auth
from services.twin_service import generate_draft, get_identity_metrics
from websocket import socketio

twin_bp = Blueprint('twin', __name__, url_prefix='/api/twin')
identity_bp = Blueprint('identity', __name__, url_prefix='/api')


@twin_bp.route('/draft/generate', methods=['POST'])
@require_auth
def generate_draft_route(user):
    data = request.json
    db = SessionLocal()
    
    try:
        recent_count = data.get('recent_messages_count', 10)
        draft_count = data.get('draft_count', 3)  # Default to 3 drafts
        result = generate_draft(db, user.id, data['chat_id'], recent_count, draft_count)
        
        socketio.emit('draft.generated', {
            'type': 'draft.generated',
            'chat_id': data['chat_id'],
            **result
        }, room=data['chat_id'])
        
        return jsonify(result)
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    finally:
        db.close()


@identity_bp.route('/identity/metrics', methods=['GET'])
@require_auth
def get_metrics(user):
    db = SessionLocal()
    try:
        metrics = get_identity_metrics(db, user.id)
        return jsonify(metrics)
    finally:
        db.close()

