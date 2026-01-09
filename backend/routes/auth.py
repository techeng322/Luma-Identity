from flask import Blueprint, request, jsonify, make_response
from database import SessionLocal
from services.auth_service import register_user, authenticate_user
from utils.auth import create_access_token, create_refresh_token
from middleware.auth import require_auth, get_current_user

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    db = SessionLocal()
    
    try:
        user = register_user(
            db, 
            data['email'], 
            data['password'], 
            data['display_name'],
            data.get('phone_number')  # Optional field
        )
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

