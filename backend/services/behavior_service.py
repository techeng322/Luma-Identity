from sqlalchemy.orm import Session
from models.behavior import UserBehaviorEvent


def log_message_event(
    db: Session,
    user_id: str,
    chat_id: str,
    message_id: str,
    character_count: int = None,
    token_estimate: int = None,
    response_time_ms: int = None,
    edit_used: bool = False,
    draft_used: bool = False,
    draft_modified: bool = False,
    draft_rejected: bool = False,
    silence_gap_ms: int = None,
    draft_text: str = None
):
    event = UserBehaviorEvent(
        user_id=user_id,
        chat_id=chat_id,
        message_id=message_id,
        character_count=character_count,
        token_estimate=token_estimate,
        response_time_ms=response_time_ms,
        edit_used=edit_used,
        draft_used=draft_used,
        draft_modified=draft_modified,
        draft_rejected=draft_rejected,
        silence_gap_ms=silence_gap_ms,
        draft_text=draft_text
    )
    db.add(event)
    db.commit()
    return event

