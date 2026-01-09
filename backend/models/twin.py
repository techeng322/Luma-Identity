from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text, Integer
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import uuid


class TwinProfile(Base):
    __tablename__ = 'twin_profiles'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, unique=True, nullable=False, index=True)
    learning_progress = Column(Float, default=0.0)
    stability_score = Column(Float, default=0.0)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class TwinDraft(Base):
    __tablename__ = 'twin_drafts'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey('users.id'), nullable=False, index=True)
    chat_id = Column(String, ForeignKey('chats.id'), nullable=False)
    draft_text = Column(Text, nullable=False)
    confidence = Column(Float, nullable=False)
    reasoning = Column(Text, nullable=True)
    style_tags = Column(Text, nullable=True)  # JSON string of tags
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    
    # Track if draft was used/modified/rejected
    was_used = Column(String, nullable=True)  # 'used', 'modified', 'rejected', or None


class LearnedPattern(Base):
    __tablename__ = 'learned_patterns'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey('users.id'), nullable=False, index=True)
    pattern = Column(Text, nullable=False)  # Description of the pattern
    pattern_type = Column(String, nullable=False)  # 'response_style', 'greeting', 'question_response', etc.
    frequency = Column(Integer, default=1)  # How often this pattern appears
    confidence = Column(Float, default=0.5)  # Confidence in this pattern
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

