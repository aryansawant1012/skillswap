import re
from typing import Dict, Any, List

# Standard moderation keywords & patterns
PROFANITY_LIST = {
    "hate", "idiot", "stupid", "scam", "trash", "fraud", "cheat", "dumb", "abuse", "loser",
    "bitch", "bastard", "damn", "asshole", "fuck", "shit", "crap"
}

SPAM_PATTERNS = [
    r'(https?:\/\/bit\.ly\/[a-zA-Z0-9]+)',
    r'(t\.me\/[a-zA-Z0-9_]+)',
    r'(whatsapp.*?\+?[0-9]{8,15})',
    r'(buy followers|cheap credits|make money fast|crypto pump)'
]

CONTACT_LEAK_PATTERNS = [
    r'(\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b)',  # Email addresses
    r'(\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9})' # Phone numbers
]

def moderate_content(text: str) -> Dict[str, Any]:
    """Inspects text content for profanity, off-platform contact leaks, or spam."""
    if not text or not text.strip():
        return {
            "is_appropriate": True,
            "confidence": 1.0,
            "flags": [],
            "recommendation": "allow",
            "message": "Content is empty or clean."
        }

    clean_text = text.strip()
    lower_text = clean_text.lower()
    flags: List[str] = []

    # 1. Profanity check
    words = re.findall(r'[a-zA-Z]+', lower_text)
    flagged_words = [w for w in words if w in PROFANITY_LIST]
    if flagged_words:
        flags.append(f"Inappropriate or abusive language detected ({', '.join(set(flagged_words))})")

    # 2. Spam patterns
    for pattern in SPAM_PATTERNS:
        if re.search(pattern, lower_text):
            flags.append("Suspicious marketing or spam link detected")
            break

    # 3. Off-platform contact sharing (SkillSwap economy integrity check)
    contact_leaks = []
    for pattern in CONTACT_LEAK_PATTERNS:
        matches = re.findall(pattern, clean_text)
        if matches:
            contact_leaks.extend(matches)
    
    if contact_leaks:
        flags.append("Potential direct contact leak detected (emails/phone numbers should be kept private)")

    is_appropriate = len(flags) == 0
    recommendation = "allow" if is_appropriate else ("block" if flagged_words else "flag_for_review")

    return {
        "is_appropriate": is_appropriate,
        "confidence": 0.95 if is_appropriate else 0.88,
        "flags": flags,
        "recommendation": recommendation,
        "message": "Content verified and safe." if is_appropriate else f"Content flagged with {len(flags)} rule(s)."
    }
