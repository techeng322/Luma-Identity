from flask import Flask, request
from flask_cors import CORS
from config import Config
from routes import auth_bp, users_bp, chats_bp, messages_bp, twin_bp, identity_bp
from websocket import socketio
from middleware.cors import handle_options

app = Flask(__name__)
app.config['SECRET_KEY'] = Config.JWT_SECRET

# Configure CORS with proper headers
CORS(
    app,
    origins=Config.CORS_ORIGINS,
    supports_credentials=True,
    allow_headers=['Content-Type', 'Authorization'],
    methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
)

# Handle OPTIONS requests globally
@app.before_request
def handle_preflight():
    if request.method == 'OPTIONS':
        return handle_options()

app.register_blueprint(auth_bp)
app.register_blueprint(users_bp)
app.register_blueprint(chats_bp)
app.register_blueprint(messages_bp)
app.register_blueprint(twin_bp)
app.register_blueprint(identity_bp)

socketio.init_app(app, cors_allowed_origins=Config.CORS_ORIGINS)


if __name__ == '__main__':
    import os
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') != 'production'
    socketio.run(
        app, 
        host='0.0.0.0', 
        port=port, 
        debug=debug,
        allow_unsafe_werkzeug=True  # Required for production with PM2
    )

