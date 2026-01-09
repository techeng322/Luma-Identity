from sqlalchemy import Column, String, DateTime, ForeignKey, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import enum
import uuid


class MessageStatus(enum.Enum):
    SENT = 'sent'
    DELIVERED = 'delivered'
    READ = 'read'


class Message(Base):
    __tablename__ = 'messages'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    chat_id = Column(String, ForeignKey('chats.id'), nullable=False)
    sender_id = Column(String, ForeignKey('users.id'), nullable=False)
    content = Column(String, nullable=False)
    status = Column(Enum(MessageStatus), default=MessageStatus.SENT)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    chat = relationship('Chat', back_populates='messages')
    sender = relationship('User', back_populates='sent_messages')

