from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from database import Base
import uuid


class UserBehaviorEvent(Base):
    __tablename__ = 'user_behavior_events'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    chat_id = Column(String, ForeignKey('chats.id'), nullable=False)
    message_id = Column(String, ForeignKey('messages.id'), nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    character_count = Column(Integer, nullable=True)
    token_estimate = Column(Integer, nullable=True)
    response_time_ms = Column(Integer, nullable=True)
    edit_used = Column(Boolean, default=False)
    draft_used = Column(Boolean, default=False)
    draft_modified = Column(Boolean, default=False)
    draft_rejected = Column(Boolean, default=False)
    silence_gap_ms = Column(Integer, nullable=True)
    draft_text = Column(Text, nullable=True)  # Store original draft text for edit distance calculation

