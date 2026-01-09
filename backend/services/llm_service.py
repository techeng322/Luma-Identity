from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from models.message import Message
import re
from collections import Counter
from difflib import SequenceMatcher
import random


def _similarity(a: str, b: str) -> float:
    """Calculate similarity between two strings"""
    return SequenceMatcher(None, a.lower(), b.lower()).ratio()


def _extract_keywords(text: str) -> set:
    """Extract meaningful keywords from text"""
    # Remove common words and extract significant terms
    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'}
    words = re.findall(r'\b\w+\b', text.lower())
    return {w for w in words if len(w) > 2 and w not in stop_words}


def _find_similar_messages(db: Session, user_id: str, incoming_message: str, limit: int = 20, max_history: int = 200):
    """
    Find messages from other users that are similar to the incoming message.
    Prioritizes recent messages over older ones.
    """
    # Limit to most recent messages (prioritize recent history)
    # Get messages from last 200 messages (instead of 500)
    all_messages = db.query(Message).filter(
        Message.sender_id != user_id
    ).order_by(Message.created_at.desc()).limit(max_history).all()
    
    incoming_keywords = _extract_keywords(incoming_message)
    if not incoming_keywords:
        return []
    
    if not all_messages:
        return []
    
    # Score messages by similarity AND recency
    scored_messages = []
    for idx, msg in enumerate(all_messages):
        msg_keywords = _extract_keywords(msg.content)
        if not msg_keywords:
            continue
        
        # Calculate keyword overlap
        overlap = len(incoming_keywords & msg_keywords)
        total_unique = len(incoming_keywords | msg_keywords)
        keyword_score = overlap / total_unique if total_unique > 0 else 0
        
        # Calculate text similarity
        text_similarity = _similarity(incoming_message, msg.content)
        
        # Calculate recency score (more recent = higher score)
        # Messages are already sorted by created_at desc, so index 0 is most recent
        # Recency weight: 1.0 for most recent, decreasing linearly
        recency_weight = 1.0 - (idx / len(all_messages)) * 0.3  # Max 30% boost for recency
        recency_weight = max(0.7, recency_weight)  # Minimum 0.7 weight
        
        # Combined score: similarity (70%) + recency boost (30%)
        similarity_score = (keyword_score * 0.6) + (text_similarity * 0.4)
        combined_score = similarity_score * recency_weight
        
        if combined_score > 0.1:  # Minimum threshold
            scored_messages.append((combined_score, msg, idx))  # Include index for sorting
    
    # Sort by score (descending), then by recency (ascending index = more recent)
    scored_messages.sort(key=lambda x: (x[0], -x[2]), reverse=True)
    return [msg for _, msg, _ in scored_messages[:limit]]


def _find_user_responses(db: Session, user_id: str, similar_messages: list):
    """
    Find how the user responded to similar messages.
    Returns responses with their timestamps for recency weighting.
    """
    responses_with_meta = []
    
    for similar_msg in similar_messages:
        # Find the user's response that came after this message
        user_response = db.query(Message).filter(
            and_(
                Message.chat_id == similar_msg.chat_id,
                Message.sender_id == user_id,
                Message.created_at > similar_msg.created_at
            )
        ).order_by(Message.created_at.asc()).first()
        
        if user_response:
            responses_with_meta.append({
                'content': user_response.content,
                'created_at': user_response.created_at,
                'similar_msg_time': similar_msg.created_at
            })
    
    # Sort by recency (most recent first)
    responses_with_meta.sort(key=lambda x: x['created_at'], reverse=True)
    
    # Return just the content, but now sorted by recency
    return [r['content'] for r in responses_with_meta]


def _analyze_response_patterns(responses: list):
    """Analyze patterns in user responses"""
    if not responses:
        return None
    
    # Find common patterns
    # 1. Most frequent response
    response_counter = Counter(responses)
    most_common = response_counter.most_common(1)[0][0]
    
    # 2. Average length
    avg_length = sum(len(r) for r in responses) / len(responses)
    
    # 3. Common starting phrases
    start_phrases = [r.split()[0:3] for r in responses if r.split()]
    if start_phrases:
        common_start = ' '.join(Counter([tuple(p) for p in start_phrases]).most_common(1)[0][0])
    else:
        common_start = None
    
    return {
        'most_common': most_common,
        'avg_length': avg_length,
        'common_start': common_start,
        'sample_count': len(responses)
    }


def _analyze_message_type(message: str) -> dict:
    """Analyze the type and characteristics of the incoming message"""
    msg_lower = message.lower().strip()
    msg_clean = re.sub(r'[^\w\s]', '', msg_lower)
    words = msg_clean.split()
    
    # Check for questions
    is_question = '?' in message or any(msg_lower.startswith(q) for q in ['how', 'what', 'when', 'where', 'why', 'who', 'which', 'whose', 'whom'])
    
    # Check for greetings
    greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'good night', 'greetings', 'sup', 'yo']
    is_greeting = any(msg_lower.startswith(g) or msg_lower == g for g in greetings)
    
    # Check for requests
    request_patterns = ['can you', 'could you', 'would you', 'please', 'help', 'need', 'want', 'would like']
    is_request = any(rp in msg_lower for rp in request_patterns)
    
    # Check for statements/opinions
    opinion_words = ['think', 'feel', 'believe', 'opinion', 'like', 'love', 'hate', 'prefer']
    is_opinion = any(ow in msg_lower for ow in opinion_words)
    
    # Check for agreement/acknowledgment
    agreement_words = ['yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'alright', 'right', 'correct', 'exactly', 'absolutely']
    is_agreement = any(aw in msg_lower for aw in agreement_words)
    
    # Check for thanks
    thanks_words = ['thank', 'thanks', 'appreciate', 'grateful']
    is_thanks = any(tw in msg_lower for tw in thanks_words)
    
    # Check for apologies
    apology_words = ['sorry', 'apologize', 'apology', 'my bad', 'oops']
    is_apology = any(aw in msg_lower for aw in apology_words)
    
    # Check for exclamations
    is_exclamation = '!' in message and len(words) < 5
    
    # Check message length
    is_short = len(words) <= 3
    is_long = len(words) > 20
    
    # Check for URLs or links
    has_link = 'http' in msg_lower or 'www.' in msg_lower or '.com' in msg_lower
    
    return {
        'is_question': is_question,
        'is_greeting': is_greeting,
        'is_request': is_request,
        'is_opinion': is_opinion,
        'is_agreement': is_agreement,
        'is_thanks': is_thanks,
        'is_apology': is_apology,
        'is_exclamation': is_exclamation,
        'is_short': is_short,
        'is_long': is_long,
        'has_link': has_link,
        'word_count': len(words)
    }


def _generate_contextual_response(incoming_message: str, conversation_context: list = None) -> str:
    """Generate a contextual, natural-sounding response based on message analysis"""
    analysis = _analyze_message_type(incoming_message)
    msg_lower = incoming_message.lower()
    
    # Greetings - varied responses
    if analysis['is_greeting']:
        responses = [
            "Hey! How's it going?",
            "Hi there! How are you?",
            "Hello! What's up?",
            "Hey! Good to hear from you.",
            "Hi! How can I help?",
            "Hey there! How's your day going?"
        ]
        return random.choice(responses)
    
    # Questions - acknowledge and respond appropriately
    if analysis['is_question']:
        # Extract question word for context
        question_responses = [
            "That's a good question. Let me think...",
            "Hmm, let me consider that.",
            "I'm not entirely sure, but here's what I think...",
            "That's interesting. I'd say...",
            "Good question. I think...",
            "Let me think about that for a moment."
        ]
        
        # Specific question types
        if msg_lower.startswith('how'):
            return random.choice([
                "Here's how I see it...",
                "I'd approach it like this...",
                "Let me explain how..."
            ])
        elif msg_lower.startswith('what'):
            return random.choice([
                "I think it's...",
                "From what I understand...",
                "I'd say it's..."
            ])
        elif msg_lower.startswith('why'):
            return random.choice([
                "I think the reason is...",
                "That's because...",
                "Here's why I think that..."
            ])
        elif msg_lower.startswith('when'):
            return random.choice([
                "I'd say around...",
                "Probably...",
                "I think it would be..."
            ])
        elif msg_lower.startswith('where'):
            return random.choice([
                "I believe it's...",
                "It should be...",
                "I think it's located..."
            ])
        
        return random.choice(question_responses)
    
    # Requests - helpful responses
    if analysis['is_request']:
        responses = [
            "Sure, I can help with that.",
            "Absolutely! I'd be happy to help.",
            "Of course. Let me see what I can do.",
            "Sure thing! I'll help you with that.",
            "No problem. I can help you out.",
            "I'd be glad to help with that."
        ]
        return random.choice(responses)
    
    # Thanks - polite acknowledgment
    if analysis['is_thanks']:
        responses = [
            "You're welcome!",
            "Happy to help!",
            "No problem at all!",
            "Anytime!",
            "You're very welcome!",
            "Glad I could help!"
        ]
        return random.choice(responses)
    
    # Apologies - forgiving responses
    if analysis['is_apology']:
        responses = [
            "No worries at all!",
            "It's all good, don't worry about it.",
            "That's okay, no problem!",
            "No need to apologize!",
            "It's fine, really.",
            "Don't sweat it!"
        ]
        return random.choice(responses)
    
    # Agreement - positive acknowledgment
    if analysis['is_agreement']:
        responses = [
            "Exactly!",
            "I totally agree.",
            "That's right!",
            "Absolutely!",
            "You're spot on.",
            "Couldn't agree more!"
        ]
        return random.choice(responses)
    
    # Opinions - engage with the topic
    if analysis['is_opinion']:
        responses = [
            "I see what you mean.",
            "That's an interesting point.",
            "I can understand that perspective.",
            "That makes sense to me.",
            "I get where you're coming from.",
            "That's a fair point."
        ]
        return random.choice(responses)
    
    # Exclamations - match the energy
    if analysis['is_exclamation']:
        responses = [
            "That's awesome!",
            "Nice!",
            "Cool!",
            "That's great!",
            "Awesome!",
            "Sweet!"
        ]
        return random.choice(responses)
    
    # Short messages - brief acknowledgment
    if analysis['is_short']:
        responses = [
            "Got it.",
            "Understood.",
            "Sounds good.",
            "Okay.",
            "Right.",
            "I see."
        ]
        return random.choice(responses)
    
    # Long messages - thoughtful response
    if analysis['is_long']:
        responses = [
            "That's a lot to consider. Let me think about this...",
            "I appreciate you sharing all of that. Here's my take...",
            "Thanks for the detailed message. I think...",
            "That's really thoughtful. I'd say...",
            "I see what you're getting at. My thoughts are..."
        ]
        return random.choice(responses)
    
    # Links/URLs - acknowledge the share
    if analysis['has_link']:
        responses = [
            "Thanks for sharing! I'll check it out.",
            "Interesting link! Let me take a look.",
            "I'll give that a read, thanks!",
            "Thanks for sending that over!"
        ]
        return random.choice(responses)
    
    # Default - contextual acknowledgment
    # Try to extract key topics or respond to the sentiment
    if any(word in msg_lower for word in ['good', 'great', 'nice', 'awesome', 'excellent', 'wonderful']):
        return random.choice([
            "That's great to hear!",
            "Awesome!",
            "That sounds good!",
            "Nice!"
        ])
    
    if any(word in msg_lower for word in ['bad', 'terrible', 'awful', 'worst', 'hate']):
        return random.choice([
            "That's unfortunate.",
            "I'm sorry to hear that.",
            "That's tough.",
            "I understand that must be difficult."
        ])
    
    # Generic but natural responses
    generic_responses = [
        "I see what you mean.",
        "That makes sense.",
        "Got it, thanks for letting me know.",
        "I understand.",
        "Thanks for sharing that.",
        "I appreciate the update.",
        "That's interesting.",
        "I'll keep that in mind."
    ]
    
    return random.choice(generic_responses)


def _get_conversation_context(db: Session, chat_id: str, user_id: str, limit: int = 5):
    """Get recent conversation context"""
    if not chat_id:
        return []
    
    messages = db.query(Message).filter(
        Message.chat_id == chat_id
    ).order_by(Message.created_at.desc()).limit(limit).all()
    
    return [{'sender_id': m.sender_id, 'content': m.content} for m in reversed(messages)]


def generate_draft_text(db: Session, user_id: str, incoming_message: str, chat_id: str = None) -> str:
    """
    Generate a single draft text (legacy function for backward compatibility).
    """
    drafts = generate_multiple_drafts(db, user_id, incoming_message, chat_id, count=1)
    return drafts[0]['draft_text'] if drafts else "Got it, thanks."


def generate_multiple_drafts(db: Session, user_id: str, incoming_message: str, chat_id: str = None, count: int = 3) -> list:
    """
    Generate multiple draft options using pattern matching from user's message history.
    Falls back to sophisticated contextual responses when data is limited.
    Returns a list of draft dictionaries with text, confidence, and reasoning.
    """
    if not incoming_message or not incoming_message.strip():
        return [{
            'draft_text': "Got it, thanks.",
            'confidence': 0.3,
            'reasoning': 'Default response'
        }]
    
    drafts = []
    used_texts = set()  # Track used texts to avoid duplicates
    
    # Get conversation context
    context = _get_conversation_context(db, chat_id, user_id, limit=5)
    
    # Strategy 1: Find similar incoming messages and see how user responded
    # Limit to recent history (last 200 messages) and prioritize recent patterns
    similar_messages = _find_similar_messages(db, user_id, incoming_message, limit=20, max_history=200)
    
    if similar_messages:
        user_responses = _find_user_responses(db, user_id, similar_messages)
        
        if user_responses:
            # Prioritize recent responses over older ones
            # Since responses are already sorted by recency, use them in order
            # But also consider frequency for common patterns
            response_counter = Counter(user_responses)
            
            # Create a weighted list: recent responses get priority, but frequent ones also matter
            # Combine recency (position) with frequency
            weighted_responses = []
            for idx, resp in enumerate(user_responses):
                frequency = response_counter[resp]
                recency_weight = 1.0 / (idx + 1)  # More recent = higher weight
                frequency_weight = frequency / len(user_responses)
                combined_weight = (recency_weight * 0.7) + (frequency_weight * 0.3)
                weighted_responses.append((combined_weight, resp))
            
            # Sort by combined weight (most recent + frequent first)
            weighted_responses.sort(key=lambda x: x[0], reverse=True)
            unique_responses = []
            seen = set()
            for _, resp in weighted_responses:
                if resp not in seen:
                    unique_responses.append(resp)
                    seen.add(resp)
            
            # Add top unique responses as drafts (prioritizing recent ones)
            for resp in unique_responses[:min(count, len(unique_responses))]:
                if resp not in used_texts:
                    drafts.append({
                        'draft_text': resp,
                        'confidence': 0.75,
                        'reasoning': 'Based on your recent responses to similar messages'
                    })
                    used_texts.add(resp)
                    if len(drafts) >= count:
                        break
    
    # Strategy 2: Look for recent responses in the same chat (most recent first)
    if chat_id and len(drafts) < count:
        # Get the most recent incoming messages in this specific chat
        recent_incoming = db.query(Message).filter(
            and_(
                Message.chat_id == chat_id,
                Message.sender_id != user_id
            )
        ).order_by(Message.created_at.desc()).limit(10).all()  # Increased to 10 for better coverage
        
        if recent_incoming:
            recent_responses = _find_user_responses(db, user_id, recent_incoming)
            # Responses are already sorted by recency, use them in order
            for resp in recent_responses[:count - len(drafts)]:
                if resp not in used_texts:
                    drafts.append({
                        'draft_text': resp,
                        'confidence': 0.70,  # Higher confidence for same-chat recent responses
                        'reasoning': 'Based on your recent responses in this conversation'
                    })
                    used_texts.add(resp)
                    if len(drafts) >= count:
                        break
    
    # Strategy 3: Generate contextual responses to fill remaining slots
    analysis = _analyze_message_type(incoming_message)
    
    # Generate multiple contextual variations
    while len(drafts) < count:
        contextual_draft = _generate_contextual_response(incoming_message, context)
        
        # Try to generate variations by slightly modifying the response
        if contextual_draft not in used_texts:
            drafts.append({
                'draft_text': contextual_draft,
                'confidence': 0.40,
                'reasoning': 'Contextual response based on message type'
            })
            used_texts.add(contextual_draft)
        else:
            # If we got a duplicate, generate alternative variations
            alternative = _generate_alternative_contextual_response(incoming_message, analysis, used_texts)
            if alternative and alternative not in used_texts:
                drafts.append({
                    'draft_text': alternative,
                    'confidence': 0.35,
                    'reasoning': 'Alternative contextual response'
                })
                used_texts.add(alternative)
            else:
                # If we can't generate more unique responses, break
                break
    
    # Ensure we have at least one draft
    if not drafts:
        drafts.append({
            'draft_text': _generate_contextual_response(incoming_message, context),
            'confidence': 0.35,
            'reasoning': 'Contextual response'
        })
    
    return drafts[:count]


def _generate_alternative_contextual_response(incoming_message: str, analysis: dict, used_texts: set) -> str:
    """Generate alternative contextual responses when primary ones are already used"""
    msg_lower = incoming_message.lower()
    
    # Generate alternatives based on message type
    if analysis['is_question']:
        alternatives = [
            "I'm not completely sure, but I'd say...",
            "That's tricky. I think...",
            "Hmm, that's a tough one. Maybe...",
            "I'd need to think about that more, but...",
            "That's interesting. I believe..."
        ]
    elif analysis['is_greeting']:
        alternatives = [
            "Hey! Nice to hear from you.",
            "Hi! Hope you're doing well.",
            "Hello! Good to see you.",
            "Hey there! What's new?",
            "Hi! How have you been?"
        ]
    elif analysis['is_request']:
        alternatives = [
            "I can definitely help with that.",
            "Sure thing! Let me help you out.",
            "Of course! I'm here to help.",
            "Absolutely. I'll do my best to help.",
            "I'd be happy to assist with that."
        ]
    elif analysis['is_thanks']:
        alternatives = [
            "No problem!",
            "My pleasure!",
            "Don't mention it!",
            "Happy to help!",
            "It was nothing!"
        ]
    else:
        alternatives = [
            "I understand.",
            "That makes sense to me.",
            "I see what you're saying.",
            "Got it.",
            "I hear you."
        ]
    
    # Return first alternative not in used_texts
    for alt in alternatives:
        if alt not in used_texts:
            return alt
    
    return None
