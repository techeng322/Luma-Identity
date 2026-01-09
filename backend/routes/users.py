from flask import Blueprint, request, jsonify
from database import SessionLocal
from middleware.auth import require_auth
from models.user import User
from sqlalchemy import or_, func, and_

users_bp = Blueprint('users', __name__, url_prefix='/api/users')


@users_bp.route('/me', methods=['GET'])
@require_auth
def get_me(user):
    return jsonify({
        'id': user.id,
        'email': user.email,
        'display_name': user.display_name,
        'phone_number': user.phone_number,
        'avatar': user.avatar,
        'created_at': user.created_at.isoformat()
    })


@users_bp.route('/me', methods=['PATCH'])
@require_auth
def update_me(user):
    data = request.json
    db = SessionLocal()
    
    try:
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        db_user = db.query(User).filter(User.id == user.id).first()
        if not db_user:
            return jsonify({'error': 'User not found'}), 404
        
        if 'display_name' in data:
            if not data['display_name'] or not data['display_name'].strip():
                return jsonify({'error': 'Display name cannot be empty'}), 400
            db_user.display_name = data['display_name'].strip()
        
        if 'phone_number' in data:
            # Allow None/null or empty string to clear phone number
            phone_number = data['phone_number']
            db_user.phone_number = phone_number if phone_number and phone_number.strip() else None
        
        if 'avatar' in data:
            db_user.avatar = data['avatar']
        
        db.commit()
        db.refresh(db_user)
        
        return jsonify({
            'id': db_user.id,
            'email': db_user.email,
            'display_name': db_user.display_name,
            'phone_number': db_user.phone_number,
            'avatar': db_user.avatar,
            'created_at': db_user.created_at.isoformat()
        })
    except Exception as e:
        db.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        db.close()


@users_bp.route('/search', methods=['GET'])
@require_auth
def search_users(user):
    """Search users by email, phone_number, or display_name (bidirectional matching with normalization)"""
    import re
    query = request.args.get('q', '').strip()
    db = SessionLocal()
    
    try:
        if not query or len(query) < 2:
            return jsonify([])
        
        # Normalize phone number: remove all non-digit characters
        def normalize_phone(phone_str):
            if not phone_str:
                return ''
            return re.sub(r'\D', '', phone_str)  # Remove all non-digits
        
        # Normalize username/display_name: remove spaces and special characters, keep only alphanumeric
        def normalize_username(username_str):
            if not username_str:
                return ''
            return re.sub(r'[^a-zA-Z0-9]', '', username_str.lower())  # Remove all non-alphanumeric, lowercase
        
        # Normalize query for phone number matching (remove non-digits)
        query_normalized_phone = normalize_phone(query)
        # Normalize query for username matching (remove spaces and special chars)
        query_normalized_username = normalize_username(query)
        query_lower = query.lower()
        
        # Get all users except current user (we'll filter in Python for better normalization)
        all_users = db.query(User).filter(User.id != user.id).limit(100).all()
        
        # Filter with bidirectional matching and normalization
        filtered_users = []
        for u in all_users:
            # Email matching (case-insensitive, bidirectional)
            email_normalized = u.email.lower()
            email_match = query_lower in email_normalized or email_normalized in query_lower
            
            # Display name/username matching (normalized - alphanumeric only, bidirectional)
            display_normalized = normalize_username(u.display_name)
            display_match = False
            if query_normalized_username:
                display_match = query_normalized_username in display_normalized or display_normalized in query_normalized_username
            # Also check original case-insensitive matching for better compatibility
            if not display_match:
                display_lower = u.display_name.lower()
                display_match = query_lower in display_lower or display_lower in query_lower
            
            # Phone number matching (normalized - digits only, bidirectional)
            phone_match = False
            if u.phone_number:
                phone_normalized = normalize_phone(u.phone_number)
                # Match if normalized query is in normalized phone OR normalized phone is in normalized query
                if query_normalized_phone:
                    phone_match = query_normalized_phone in phone_normalized or phone_normalized in query_normalized_phone
                # Also check if original query (with formatting) matches the formatted phone number
                if not phone_match:
                    phone_lower = u.phone_number.lower()
                    phone_match = query_lower in phone_lower or phone_lower in query_lower
            
            if email_match or display_match or phone_match:
                filtered_users.append({
                    'id': u.id,
                    'email': u.email,
                    'display_name': u.display_name,
                    'phone_number': u.phone_number,
                    'avatar': u.avatar
                })
        
        return jsonify(filtered_users[:20])  # Limit to 20 results
    finally:
        db.close()

