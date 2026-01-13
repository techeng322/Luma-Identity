from sqlalchemy.orm import Session
from datetime import datetime
from models.message import Message, MessageStatus
from models.chat import Chat
from services.chat_service import get_chat_by_id
from typing import Optional


def send_message(
    db: Session, 
    chat_id: str, 
    sender_id: str, 
    content: str,
    file_url: Optional[str] = None,
    file_name: Optional[str] = None,
    file_type: Optional[str] = None,
    file_size: Optional[int] = None
) -> Message:
    get_chat_by_id(db, chat_id, sender_id)
    
    message = Message(
        chat_id=chat_id,
        sender_id=sender_id,
        content=content,
        status=MessageStatus.SENT,
        file_url=file_url,
        file_name=file_name,
        file_type=file_type,
        file_size=file_size
    )
    db.add(message)
    
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    chat.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(message)
    return message

