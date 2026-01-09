from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import uuid


class Chat(Base):
    __tablename__ = 'chats'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    participants = relationship('ChatParticipant', back_populates='chat', cascade='all, delete-orphan')
    messages = relationship('Message', back_populates='chat', cascade='all, delete-orphan')


class ChatParticipant(Base):
    __tablename__ = 'chat_participants'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    chat_id = Column(String, ForeignKey('chats.id'), nullable=False)
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    last_read_message_id = Column(String, ForeignKey('messages.id'), nullable=True)
    
    chat = relationship('Chat', back_populates='participants')
    user = relationship('User', back_populates='chats')
    last_read_message = relationship('Message', foreign_keys=[last_read_message_id])

