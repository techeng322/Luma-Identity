from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import QueuePool
from config import Config

# Optimized engine with connection pooling for 700+ concurrent users
engine = create_engine(
    Config.DATABASE_URL,
    poolclass=QueuePool,
    pool_size=50,  # Increased from 20 to handle 700 concurrent users
    max_overflow=20,  # Increased from 10 - additional connections when pool is exhausted
    pool_pre_ping=True,  # Verify connections before using (prevents stale connections)
    pool_recycle=3600,  # Recycle connections after 1 hour (prevents database timeouts)
    pool_timeout=30,  # Timeout for getting connection from pool
    echo=False,  # Set to True for SQL query logging (disable in production)
    connect_args={
        # PostgreSQL specific optimizations
        "connect_timeout": 10,
        "application_name": "luma_identity_backend"
    } if 'postgresql' in Config.DATABASE_URL.lower() else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """
    Database session dependency with proper cleanup.
    Always use this in route handlers to ensure connections are properly closed.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

