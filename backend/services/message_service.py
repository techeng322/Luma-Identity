from sqlalchemy.orm import Session
from datetime import datetime
from models.message import Message, MessageStatus
from models.chat import Chat
from services.chat_service import get_chat_by_id


def send_message(db: Session, chat_id: str, sender_id: str, content: str) -> Message:
    get_chat_by_id(db, chat_id, sender_id)
    
    message = Message(
        chat_id=chat_id,
        sender_id=sender_id,
        content=content,
        status=MessageStatus.SENT
    )
    db.add(message)
    
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    chat.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(message)
    return message

