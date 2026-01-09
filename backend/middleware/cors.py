from flask import request, jsonify
from functools import wraps
from config import Config


def handle_options():
    """Handle preflight OPTIONS requests"""
    response = jsonify({'message': 'OK'})
    origin = request.headers.get('Origin')
    
    if origin in Config.CORS_ORIGINS:
        response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Access-Control-Allow-Credentials'] = 'true'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        response.headers['Access-Control-Max-Age'] = '3600'
    
    return response

