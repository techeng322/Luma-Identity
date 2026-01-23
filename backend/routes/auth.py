from flask import Blueprint, request, jsonify, make_response
from database import SessionLocal
from services.auth_service import register_user, authenticate_user
from utils.auth import create_access_token, create_refresh_token
from utils.file_upload import save_avatar_file
from middleware.auth import require_auth, get_current_user

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    db = SessionLocal()
    
    try:
        # Handle both JSON and multipart/form-data
        avatar_url = None
        
        if request.is_json:
            data = request.json
            avatar_file = None
        else:
            # Handle multipart/form-data (with optional avatar file)
            data = {}
            if 'email' in request.form:
                data['email'] = request.form['email']
            if 'password' in request.form:
                data['password'] = request.form['password']
            if 'display_name' in request.form:
                data['display_name'] = request.form['display_name']
            if 'phone_number' in request.form:
                data['phone_number'] = request.form['phone_number']
            avatar_file = request.files.get('avatar')
        
        # Validate required fields
        if 'email' not in data or 'password' not in data or 'display_name' not in data:
            return jsonify({'error': 'Email, password, and display_name are required'}), 400
        
        # Register user first (will generate initials avatar if no avatar provided)
        user = register_user(
            db, 
            data['email'], 
            data['password'], 
            data['display_name'],
            data.get('phone_number')  # Optional field
        )
        
        # Handle avatar upload if provided (after user creation so we have user.id)
        if avatar_file:
            avatar_url, error = save_avatar_file(avatar_file, user.id)
            if error:
                # Rollback user creation if avatar upload fails
                db.delete(user)
                db.commit()
                return jsonify({'error': error}), 400
            # Update user with avatar URL
            user.avatar = avatar_url
            db.commit()
            db.refresh(user)
        
        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)
        
        response = make_response(jsonify({
            'user': {
                'id': user.id,
                'email': user.email,
                'display_name': user.display_name,
                'phone_number': user.phone_number,
                'avatar': user.avatar,
                'created_at': user.created_at.isoformat()
            },
            'access_token': access_token
        }))
        
        response.set_cookie(
            'access_token', 
            access_token, 
            httponly=True, 
            samesite='Lax',
            secure=False  # Set to True in production with HTTPS
        )
        response.set_cookie(
            'refresh_token', 
            refresh_token, 
            httponly=True, 
            samesite='Lax',
            secure=False  # Set to True in production with HTTPS
        )
        return response, 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        db.close()


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    db = SessionLocal()
    
    try:
        user = authenticate_user(db, data['email'], data['password'])
        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)
        
        response = make_response(jsonify({
            'user': {
                'id': user.id,
                'email': user.email,
                'display_name': user.display_name,
                'phone_number': user.phone_number,
                'avatar': user.avatar,
                'created_at': user.created_at.isoformat()
            },
            'access_token': access_token
        }))
        
        response.set_cookie(
            'access_token', 
            access_token, 
            httponly=True, 
            samesite='Lax',
            secure=False  # Set to True in production with HTTPS
        )
        response.set_cookie(
            'refresh_token', 
            refresh_token, 
            httponly=True, 
            samesite='Lax',
            secure=False  # Set to True in production with HTTPS
        )
        return response
    except ValueError as e:
        return jsonify({'error': str(e)}), 401
    finally:
        db.close()


@auth_bp.route('/refresh', methods=['POST'])
def refresh():
    token = request.cookies.get('refresh_token')
    if not token:
        return jsonify({'error': 'No refresh token'}), 401
    
    try:
        from utils.auth import decode_token
        payload = decode_token(token)
        if payload.get('type') != 'refresh':
            return jsonify({'error': 'Invalid token type'}), 401
        
        access_token = create_access_token(payload['user_id'])
        response = make_response(jsonify({'access_token': access_token}))
        response.set_cookie('access_token', access_token, httponly=True, samesite='Lax')
        return response
    except Exception:
        return jsonify({'error': 'Invalid token'}), 401


@auth_bp.route('/logout', methods=['POST'])
def logout():
    response = make_response(jsonify({'message': 'Logged out'}))
    response.set_cookie('access_token', '', expires=0)
    response.set_cookie('refresh_token', '', expires=0)
    return response

