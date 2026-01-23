from flask import Blueprint, request, jsonify, send_from_directory
from database import SessionLocal
from middleware.auth import require_auth
from models.user import User
from utils.file_upload import save_avatar_file
from utils.avatar import get_initials, generate_avatar_svg
from sqlalchemy import or_, func, and_
import os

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
    db = SessionLocal()
    
    try:
        # Handle both JSON and multipart/form-data
        if request.is_json:
            data = request.json
            avatar_file = None
        else:
            # Handle multipart/form-data
            data = {}
            if 'display_name' in request.form:
                data['display_name'] = request.form['display_name']
            if 'phone_number' in request.form:
                data['phone_number'] = request.form['phone_number']
            avatar_file = request.files.get('avatar')
        
        if not data and not avatar_file:
            return jsonify({'error': 'No data provided'}), 400
        
        db_user = db.query(User).filter(User.id == user.id).first()
        if not db_user:
            return jsonify({'error': 'User not found'}), 404
        
        if 'display_name' in data:
            if not data['display_name'] or not data['display_name'].strip():
                return jsonify({'error': 'Display name cannot be empty'}), 400
            db_user.display_name = data['display_name'].strip()
            # Regenerate initials avatar if display name changed and no custom avatar
            if not db_user.avatar or db_user.avatar.startswith('data:image/svg+xml'):
                initials = get_initials(db_user.display_name)
                db_user.avatar = generate_avatar_svg(initials)
        
        if 'phone_number' in data:
            # Allow None/null or empty string to clear phone number
            phone_number = data['phone_number']
            db_user.phone_number = phone_number if phone_number and phone_number.strip() else None
        
        # Handle avatar file upload
        if avatar_file:
            avatar_url, error = save_avatar_file(avatar_file, user.id)
            if error:
                return jsonify({'error': error}), 400
            db_user.avatar = avatar_url
        elif 'avatar' in data:
            # Allow setting avatar URL directly (or clearing it to regenerate initials)
            if data['avatar'] is None or data['avatar'] == '':
                # Generate initials avatar
                initials = get_initials(db_user.display_name)
                db_user.avatar = generate_avatar_svg(initials)
            else:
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


@users_bp.route('/avatar/<path:file_path>', methods=['GET'])
@require_auth
def serve_avatar(file_path, user):
    """Serve user avatar files"""
    # Security: Only allow users to access avatars
    # file_path format: user_id/avatar/filename
    parts = file_path.split('/')
    if len(parts) < 3 or parts[1] != 'avatar':
        return jsonify({'error': 'Invalid avatar path'}), 400
    
    file_user_id = parts[0]
    # Users can view any avatar (for now - could restrict to contacts only)
    
    directory = os.path.join('uploads', file_user_id, 'avatar')
    file_name = parts[-1]
    
    try:
        return send_from_directory(directory, file_name)
    except Exception as e:
        return jsonify({'error': 'Avatar not found'}), 404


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

