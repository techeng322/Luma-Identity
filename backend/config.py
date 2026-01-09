import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/identity_db')
    JWT_SECRET = os.getenv('JWT_SECRET', 'your-secret-key-change-in-production')
    JWT_ALGORITHM = 'HS256'
    JWT_ACCESS_EXPIRES = 3600  # 1 hour
    JWT_REFRESH_EXPIRES = 86400 * 7  # 7 days
    
    # LLM configuration removed - using pattern-based draft generation instead
    # No external AI/LLM services required
    
    APP_ORIGIN = os.getenv('APP_ORIGIN', 'http://localhost:3000')
    CORS_ORIGINS_STR = os.getenv('CORS_ORIGINS', 'http://localhost:3000')
    CORS_ORIGINS = [origin.strip() for origin in CORS_ORIGINS_STR.split(',')]

