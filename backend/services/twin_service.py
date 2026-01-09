from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from models.twin import TwinProfile, TwinDraft, LearnedPattern
from models.behavior import UserBehaviorEvent
from models.message import Message
from services.chat_service import get_chat_messages
from services.llm_service import generate_draft_text
from datetime import datetime, timedelta
import json
from collections import Counter
import re
import statistics


def generate_draft(db: Session, user_id: str, chat_id: str, recent_count: int = 10, draft_count: int = 3):
    messages = get_chat_messages(db, chat_id, user_id, limit=recent_count)
    messages.reverse()
    
    # Get the last incoming message (from the other participant)
    incoming_message = None
    for msg in reversed(messages):
        if msg.sender_id != user_id:
            incoming_message = msg.content
            break
    
    # Generate multiple drafts using pattern matching (no AI)
    from services.llm_service import generate_multiple_drafts
    
    if incoming_message:
        drafts = generate_multiple_drafts(db, user_id, incoming_message, chat_id, count=draft_count)
    else:
        drafts = [{
            'draft_text': "Got it, thanks.",
            'confidence': 0.3,
            'reasoning': 'Default response'
        }]
    
    # Calculate pattern count for overall confidence
    pattern_count = 0
    if chat_id and incoming_message:
        # Count how many times user responded in this chat
        chat_responses = db.query(Message).filter(
            and_(
                Message.chat_id == chat_id,
                Message.sender_id == user_id
            )
        ).count()
        pattern_count = min(chat_responses, 5)  # Cap at 5 for calculation
    
    # Format drafts with style_tags and store them in database
    formatted_drafts = []
    for draft in drafts:
        # Store draft in database
        draft_record = TwinDraft(
            user_id=user_id,
            chat_id=chat_id,
            draft_text=draft['draft_text'],
            confidence=round(draft.get('confidence', 0.4), 2),
            reasoning=draft.get('reasoning', 'Contextual response'),
            style_tags=json.dumps(draft.get('style_tags', []))
        )
        db.add(draft_record)
        
        formatted_drafts.append({
            'draft_text': draft['draft_text'],
            'confidence': round(draft.get('confidence', 0.4), 2),
            'style_tags': draft.get('style_tags', []),
            'reasoning': draft.get('reasoning', 'Contextual response')
        })
    
    db.commit()
    
    # Return multiple drafts
    return {
        'drafts': formatted_drafts,
        'count': len(formatted_drafts)
    }


def get_identity_metrics(db: Session, user_id: str):
    profile = db.query(TwinProfile).filter(TwinProfile.user_id == user_id).first()
    
    if not profile:
        profile = TwinProfile(user_id=user_id)
        db.add(profile)
        db.commit()
    
    total_events = db.query(UserBehaviorEvent).filter(
        UserBehaviorEvent.user_id == user_id
    ).count()
    
    draft_events = db.query(UserBehaviorEvent).filter(
        and_(
            UserBehaviorEvent.user_id == user_id,
            or_(
                UserBehaviorEvent.draft_used == True,
                UserBehaviorEvent.draft_modified == True,
                UserBehaviorEvent.draft_rejected == True
            )
        )
    ).count()
    
    accepted = db.query(UserBehaviorEvent).filter(
        and_(UserBehaviorEvent.user_id == user_id, UserBehaviorEvent.draft_used == True)
    ).count()
    
    acceptance_rate = (accepted / draft_events * 100) if draft_events > 0 else 0
    
    learning_progress = min(total_events * 2, 100)
    
    # Calculate stability score based on consistency metrics
    stability_score = _calculate_stability_score(db, user_id)
    
    # Calculate average edit distance from draft_modified events
    edit_distance = _calculate_edit_distance(db, user_id)
    
    # Get recent drafts (last 10)
    recent_draft_records = db.query(TwinDraft).filter(
        TwinDraft.user_id == user_id
    ).order_by(desc(TwinDraft.created_at)).limit(10).all()
    
    recent_drafts = []
    for draft_record in recent_draft_records:
        style_tags = []
        if draft_record.style_tags:
            try:
                style_tags = json.loads(draft_record.style_tags)
            except:
                style_tags = []
        
        recent_drafts.append({
            'draft_text': draft_record.draft_text,
            'confidence': draft_record.confidence,
            'style_tags': style_tags,
            'reasoning': draft_record.reasoning,
            'created_at': draft_record.created_at.isoformat() if draft_record.created_at else None
        })
    
    # Extract learned patterns from user messages
    learned_patterns = _extract_learned_patterns(db, user_id)
    
    return {
        'learning_progress': round(learning_progress, 1),
        'stability_score': round(stability_score, 1),
        'draft_acceptance_rate': round(acceptance_rate, 1),
        'average_edit_distance': round(edit_distance, 1),
        'learned_patterns': learned_patterns,
        'recent_drafts': recent_drafts
    }


def _extract_learned_patterns(db: Session, user_id: str, limit: int = 10):
    """Extract learned patterns from user's message history"""
    # Get recent user messages (last 200)
    user_messages = db.query(Message).filter(
        Message.sender_id == user_id
    ).order_by(desc(Message.created_at)).limit(200).all()
    
    if len(user_messages) < 5:
        return []  # Need at least 5 messages to identify patterns
    
    patterns = []
    
    # Pattern 1: Common greeting patterns
    greetings = []
    for msg in user_messages:
        msg_lower = msg.content.lower().strip()
        if any(g in msg_lower for g in ['hi', 'hello', 'hey', 'good morning', 'good afternoon']):
            # Extract the greeting part (first few words)
            words = msg.content.split()[:3]
            if words:
                greetings.append(' '.join(words))
    
    if len(greetings) >= 3:
        greeting_counter = Counter(greetings)
        most_common_greeting = greeting_counter.most_common(1)[0]
        if most_common_greeting[1] >= 2:
            patterns.append({
                'id': f'greeting_{user_id}',
                'pattern': f"Often greets with: '{most_common_greeting[0]}'",
                'created_at': datetime.utcnow().isoformat()
            })
    
    # Pattern 2: Response length patterns
    message_lengths = [len(msg.content) for msg in user_messages]
    avg_length = sum(message_lengths) / len(message_lengths) if message_lengths else 0
    
    if avg_length > 0:
        if avg_length < 20:
            length_pattern = "Tends to send short, concise messages"
        elif avg_length < 100:
            length_pattern = "Typically sends medium-length messages"
        else:
            length_pattern = "Often sends longer, detailed messages"
        
        patterns.append({
            'id': f'length_{user_id}',
            'pattern': length_pattern,
            'created_at': datetime.utcnow().isoformat()
        })
    
    # Pattern 3: Common response patterns (from draft usage)
    draft_used_events = db.query(UserBehaviorEvent).filter(
        and_(
            UserBehaviorEvent.user_id == user_id,
            UserBehaviorEvent.draft_used == True
        )
    ).order_by(desc(UserBehaviorEvent.timestamp)).limit(50).all()
    
    if len(draft_used_events) >= 5:
        patterns.append({
            'id': f'draft_usage_{user_id}',
            'pattern': f"Frequently uses draft suggestions ({len(draft_used_events)} times)",
            'created_at': datetime.utcnow().isoformat()
        })
    
    # Pattern 4: Question response style
    question_responses = []
    for msg in user_messages[:50]:  # Check recent messages
        if '?' in msg.content or any(q in msg.content.lower()[:20] for q in ['how', 'what', 'when', 'where', 'why']):
            # This is likely a response to a question
            first_words = msg.content.split()[:5]
            if first_words:
                question_responses.append(' '.join(first_words))
    
    if len(question_responses) >= 3:
        response_counter = Counter(question_responses)
        most_common = response_counter.most_common(1)[0]
        if most_common[1] >= 2:
            patterns.append({
                'id': f'question_response_{user_id}',
                'pattern': f"Often responds to questions starting with: '{most_common[0]}...'",
                'created_at': datetime.utcnow().isoformat()
            })
    
    # Pattern 5: Response time pattern
    response_times = [e.response_time_ms for e in db.query(UserBehaviorEvent).filter(
        and_(
            UserBehaviorEvent.user_id == user_id,
            UserBehaviorEvent.response_time_ms.isnot(None)
        )
    ).limit(50).all() if e.response_time_ms]
    
    if len(response_times) >= 5:
        avg_response_time = sum(response_times) / len(response_times)
        if avg_response_time < 60000:  # Less than 1 minute
            time_pattern = "Typically responds quickly"
        elif avg_response_time < 300000:  # Less than 5 minutes
            time_pattern = "Usually responds within a few minutes"
        else:
            time_pattern = "Takes time to craft thoughtful responses"
        
        patterns.append({
            'id': f'response_time_{user_id}',
            'pattern': time_pattern,
            'created_at': datetime.utcnow().isoformat()
        })
    
    # Store patterns in database (update existing or create new)
    for pattern_data in patterns:
        existing = db.query(LearnedPattern).filter(
            LearnedPattern.id == pattern_data['id']
        ).first()
        
        if existing:
            existing.pattern = pattern_data['pattern']
            existing.updated_at = datetime.utcnow()
        else:
            pattern_record = LearnedPattern(
                id=pattern_data['id'],
                user_id=user_id,
                pattern=pattern_data['pattern'],
                pattern_type='auto_detected',
                frequency=1,
                confidence=0.7
            )
            db.add(pattern_record)
    
    db.commit()
    
    # Return formatted patterns for API
    stored_patterns = db.query(LearnedPattern).filter(
        LearnedPattern.user_id == user_id
    ).order_by(desc(LearnedPattern.updated_at)).limit(limit).all()
    
    return [{
        'id': p.id,
        'pattern': p.pattern,
        'created_at': p.updated_at.isoformat() if p.updated_at else p.created_at.isoformat()
    } for p in stored_patterns]


def _calculate_stability_score(db: Session, user_id: str) -> float:
    """
    Calculate stability score based on consistency in:
    - Message length variance
    - Response time consistency
    - Draft acceptance consistency
    Returns a score from 0.0 to 100.0
    """
    # Get recent user messages (last 100)
    user_messages = db.query(Message).filter(
        Message.sender_id == user_id
    ).order_by(desc(Message.created_at)).limit(100).all()
    
    if len(user_messages) < 5:
        return 50.0  # Default score with insufficient data
    
    # Factor 1: Message length consistency (0-30 points)
    message_lengths = [len(msg.content) for msg in user_messages]
    if len(message_lengths) > 1:
        length_mean = statistics.mean(message_lengths)
        length_stdev = statistics.stdev(message_lengths) if len(message_lengths) > 1 else 0
        # Lower variance = higher score
        # Normalize: if stdev is 0, perfect score. If stdev > mean, very low score
        length_consistency = max(0, 30 * (1 - min(length_stdev / (length_mean + 1), 1)))
    else:
        length_consistency = 15
    
    # Factor 2: Response time consistency (0-30 points)
    response_times = [
        e.response_time_ms for e in db.query(UserBehaviorEvent).filter(
            and_(
                UserBehaviorEvent.user_id == user_id,
                UserBehaviorEvent.response_time_ms.isnot(None)
            )
        ).order_by(desc(UserBehaviorEvent.timestamp)).limit(50).all()
        if e.response_time_ms and e.response_time_ms > 0
    ]
    
    if len(response_times) > 1:
        time_mean = statistics.mean(response_times)
        time_stdev = statistics.stdev(response_times)
        # Lower variance = higher score
        time_consistency = max(0, 30 * (1 - min(time_stdev / (time_mean + 1), 1)))
    else:
        time_consistency = 15
    
    # Factor 3: Draft acceptance consistency (0-25 points)
    # Check if user consistently accepts/rejects/modifies drafts
    draft_events = db.query(UserBehaviorEvent).filter(
        and_(
            UserBehaviorEvent.user_id == user_id,
            or_(
                UserBehaviorEvent.draft_used == True,
                UserBehaviorEvent.draft_modified == True,
                UserBehaviorEvent.draft_rejected == True
            )
        )
    ).order_by(desc(UserBehaviorEvent.timestamp)).limit(50).all()
    
    if len(draft_events) >= 5:
        # Calculate acceptance rate consistency
        # Split into two halves and compare acceptance rates
        mid_point = len(draft_events) // 2
        first_half = draft_events[:mid_point]
        second_half = draft_events[mid_point:]
        
        first_acceptance = sum(1 for e in first_half if e.draft_used) / len(first_half) if first_half else 0
        second_acceptance = sum(1 for e in second_half if e.draft_used) / len(second_half) if second_half else 0
        
        # Consistency = how similar the acceptance rates are
        acceptance_diff = abs(first_acceptance - second_acceptance)
        draft_consistency = 25 * (1 - min(acceptance_diff, 1))
    else:
        draft_consistency = 12.5
    
    # Factor 4: Message style consistency (0-15 points)
    # Check if user uses similar greeting patterns, punctuation, etc.
    greeting_patterns = []
    for msg in user_messages[:30]:
        # Check for greetings
        msg_lower = msg.content.lower().strip()
        if any(g in msg_lower[:10] for g in ['hi', 'hello', 'hey']):
            greeting_patterns.append(1)
        else:
            greeting_patterns.append(0)
    
    if len(greeting_patterns) >= 5:
        # Calculate consistency in greeting usage
        greeting_consistency = 1 - (statistics.stdev(greeting_patterns) if len(greeting_patterns) > 1 else 0)
        style_consistency = max(0, 15 * greeting_consistency)
    else:
        style_consistency = 7.5
    
    # Total stability score
    total_score = length_consistency + time_consistency + draft_consistency + style_consistency
    
    # Update profile with calculated score
    profile = db.query(TwinProfile).filter(TwinProfile.user_id == user_id).first()
    if profile:
        profile.stability_score = total_score
        db.commit()
    
    return round(total_score, 1)


def _calculate_edit_distance(db: Session, user_id: str) -> float:
    """
    Calculate average edit distance between draft text and final message text.
    Uses Levenshtein distance algorithm.
    """
    # Get events where draft was modified
    modified_events = db.query(UserBehaviorEvent).filter(
        and_(
            UserBehaviorEvent.user_id == user_id,
            UserBehaviorEvent.draft_modified == True,
            UserBehaviorEvent.draft_text.isnot(None)
        )
    ).order_by(desc(UserBehaviorEvent.timestamp)).limit(50).all()
    
    if not modified_events:
        return 0.0
    
    edit_distances = []
    
    for event in modified_events:
        if not event.draft_text or not event.message_id:
            continue
        
        # Get the final message content
        message = db.query(Message).filter(Message.id == event.message_id).first()
        if not message:
            continue
        
        draft_text = event.draft_text.strip()
        final_text = message.content.strip()
        
        if not draft_text or not final_text:
            continue
        
        # Calculate Levenshtein distance
        distance = _levenshtein_distance(draft_text, final_text)
        # Normalize by max length to get a percentage
        max_len = max(len(draft_text), len(final_text))
        if max_len > 0:
            normalized_distance = (distance / max_len) * 100
            edit_distances.append(normalized_distance)
    
    if not edit_distances:
        return 0.0
    
    # Return average edit distance
    avg_distance = statistics.mean(edit_distances)
    return round(avg_distance, 1)


def _levenshtein_distance(s1: str, s2: str) -> int:
    """
    Calculate Levenshtein distance between two strings.
    Returns the minimum number of single-character edits needed to transform s1 into s2.
    """
    if len(s1) < len(s2):
        return _levenshtein_distance(s2, s1)
    
    if len(s2) == 0:
        return len(s1)
    
    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row
    
    return previous_row[-1]

