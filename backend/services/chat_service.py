from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from models.chat import Chat, ChatParticipant
from models.user import User
from models.message import Message, MessageStatus


def get_user_chats(db: Session, user_id: str):
    # Use join to get chats where user is a participant
    chats = db.query(Chat).join(
        ChatParticipant,
        Chat.id == ChatParticipant.chat_id
    ).filter(
        ChatParticipant.user_id == user_id
    ).distinct().all()
    
    for chat in chats:
        # Get the other participant's information
        other_participant_record = db.query(ChatParticipant).filter(
            and_(
                ChatParticipant.chat_id == chat.id,
                ChatParticipant.user_id != user_id
            )
        ).first()
        
        if other_participant_record:
            other_user = db.query(User).filter(
                User.id == other_participant_record.user_id
            ).first()
            
            if other_user:
                chat.other_participant = {
                    'id': other_user.id,
                    'display_name': other_user.display_name,
                    'email': other_user.email,
                    'avatar': other_user.avatar
                }
        
        # Get last message
        last_message = db.query(Message).filter(
            Message.chat_id == chat.id
        ).order_by(Message.created_at.desc()).first()
        
        if last_message:
            chat.last_message = {
                'id': last_message.id,
                'content': last_message.content or '',
                'created_at': last_message.created_at.isoformat(),
                'sender_id': last_message.sender_id
            }
            # Add file info if present
            if last_message.file_url:
                chat.last_message['file_url'] = last_message.file_url
                chat.last_message['file_name'] = last_message.file_name
                chat.last_message['file_type'] = last_message.file_type
        
        # Calculate unread count
        participant = db.query(ChatParticipant).filter(
            and_(
                ChatParticipant.chat_id == chat.id,
                ChatParticipant.user_id == user_id
            )
        ).first()
        
        if participant and participant.last_read_message_id:
            # Count messages after last read message
            last_read_msg = db.query(Message).filter(
                Message.id == participant.last_read_message_id
            ).first()
            
            if last_read_msg:
                unread_count = db.query(Message).filter(
                    and_(
                        Message.chat_id == chat.id,
                        Message.created_at > last_read_msg.created_at,
                        Message.sender_id != user_id  # Don't count own messages
                    )
                ).count()
                chat.unread_count = unread_count
            else:
                # If last_read_message doesn't exist, count all messages from others
                chat.unread_count = db.query(Message).filter(
                    and_(
                        Message.chat_id == chat.id,
                        Message.sender_id != user_id
                    )
                ).count()
        else:
            # No messages read yet, count all messages from others
            chat.unread_count = db.query(Message).filter(
                and_(
                    Message.chat_id == chat.id,
                    Message.sender_id != user_id
                )
            ).count()
    
    return chats


def create_chat(db: Session, user_id: str, participant_identifier: str = None, participant_id: str = None) -> Chat:
    """Create a chat with a participant. Can identify participant by email or user_id."""
    if participant_id:
        participant = db.query(User).filter(User.id == participant_id).first()
    elif participant_identifier:
        # Try to find by email first, then by phone_number
        participant = db.query(User).filter(
            or_(
                User.email == participant_identifier,
                User.phone_number == participant_identifier
            )
        ).first()
    else:
        raise ValueError('Either participant_identifier or participant_id must be provided')
    
    if not participant:
        raise ValueError('User not found')
    
    if participant.id == user_id:
        raise ValueError('Cannot create chat with yourself')
    
    existing = db.query(Chat).join(ChatParticipant).filter(
        and_(
            ChatParticipant.user_id == user_id,
            Chat.id.in_(
                db.query(ChatParticipant.chat_id).filter(
                    ChatParticipant.user_id == participant.id
                )
            )
        )
    ).first()
    
    if existing:
        return existing
    
    chat = Chat()
    db.add(chat)
    db.flush()
    
    db.add(ChatParticipant(chat_id=chat.id, user_id=user_id))
    db.add(ChatParticipant(chat_id=chat.id, user_id=participant.id))
    db.commit()
    db.refresh(chat)
    return chat


def get_chat_by_id(db: Session, chat_id: str, user_id: str) -> Chat:
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if not chat:
        raise ValueError('Chat not found')
    
    is_participant = db.query(ChatParticipant).filter(
        and_(ChatParticipant.chat_id == chat_id, ChatParticipant.user_id == user_id)
    ).first()
    
    if not is_participant:
        raise ValueError('Access denied')
    
    return chat


def get_chat_messages(db: Session, chat_id: str, user_id: str, limit: int = 50):
    get_chat_by_id(db, chat_id, user_id)
    messages = db.query(Message).filter(
        Message.chat_id == chat_id
    ).order_by(Message.created_at.desc()).limit(limit).all()
    
    # Mark messages with is_read status for current user
    for message in messages:
        if message.sender_id != user_id:
            # For received messages, check if read based on last_read_message_id
            participant = db.query(ChatParticipant).filter(
                and_(
                    ChatParticipant.chat_id == chat_id,
                    ChatParticipant.user_id == user_id
                )
            ).first()
            
            if participant and participant.last_read_message_id:
                last_read_msg = db.query(Message).filter(
                    Message.id == participant.last_read_message_id
                ).first()
                if last_read_msg:
                    message.is_read = message.created_at <= last_read_msg.created_at
                else:
                    message.is_read = False
            else:
                message.is_read = False
        else:
            # For sent messages, check if other participant has read it
            other_participants = db.query(ChatParticipant).filter(
                and_(
                    ChatParticipant.chat_id == chat_id,
                    ChatParticipant.user_id != user_id
                )
            ).all()
            
            message.is_read = False
            for participant in other_participants:
                if participant.last_read_message_id:
                    last_read_msg = db.query(Message).filter(
                        Message.id == participant.last_read_message_id
                    ).first()
                    if last_read_msg and message.created_at <= last_read_msg.created_at:
                        message.is_read = True
                        message.status = MessageStatus.READ
                        break
    
    return messages


def mark_chat_as_read(db: Session, chat_id: str, user_id: str):
    """Mark all messages in a chat as read by updating last_read_message_id"""
    # Verify user is participant
    get_chat_by_id(db, chat_id, user_id)
    
    # Get the latest message in the chat
    latest_message = db.query(Message).filter(
        Message.chat_id == chat_id
    ).order_by(Message.created_at.desc()).first()
    
    if not latest_message:
        return  # No messages to mark as read
    
    # Update participant's last_read_message_id
    participant = db.query(ChatParticipant).filter(
        and_(
            ChatParticipant.chat_id == chat_id,
            ChatParticipant.user_id == user_id
        )
    ).first()
    
    if participant:
        participant.last_read_message_id = latest_message.id
        db.commit()
    
    return latest_message


def mark_message_as_read(db: Session, message_id: str, user_id: str):
    """Mark a specific message (and all before it) as read"""
    message = db.query(Message).filter(Message.id == message_id).first()
    if not message:
        raise ValueError('Message not found')
    
    # Verify user is participant
    get_chat_by_id(db, message.chat_id, user_id)
    
    # Update participant's last_read_message_id
    participant = db.query(ChatParticipant).filter(
        and_(
            ChatParticipant.chat_id == message.chat_id,
            ChatParticipant.user_id == user_id
        )
    ).first()
    
    if participant:
        # Only update if this message is newer than current last_read
        if not participant.last_read_message_id:
            participant.last_read_message_id = message_id
        else:
            current_last_read = db.query(Message).filter(
                Message.id == participant.last_read_message_id
            ).first()
            if current_last_read and message.created_at > current_last_read.created_at:
                participant.last_read_message_id = message_id
        
        db.commit()
    
    return message

