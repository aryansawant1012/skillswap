import re
from typing import List, Dict, Any
import numpy as np

def tokenize(text: str) -> set:
    """Extract lowercase alphanumeric tokens from text."""
    if not text:
        return set()
    return set(re.findall(r'[a-zA-Z0-9+#]+', text.lower()))

def calculate_jaccard_similarity(set_a: set, set_b: set) -> float:
    if not set_a or not set_b:
        return 0.0
    intersection = set_a.intersection(set_b)
    union = set_a.union(set_b)
    return len(intersection) / len(union) if union else 0.0

def match_mentors_engine(learner_profile: Dict[str, Any], mentors: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Evaluates candidate mentors against learner's requirements using multi-factor scoring:
    1. Skill & Domain Relevance (50%)
    2. Mentor Rating & Reputation (25%)
    3. Experience / Platform Level (15%)
    4. Budget / Affordability (10%)
    """
    learner_skills = [s.lower() for s in learner_profile.get("skills", [])]
    learner_goals = learner_profile.get("goals", "")
    target_level = learner_profile.get("level", "beginner").lower()
    max_credits = learner_profile.get("max_credits", None)

    learner_text = f"{' '.join(learner_skills)} {learner_goals}".lower()
    learner_tokens = tokenize(learner_text)

    scored_mentors = []

    for mentor in mentors:
        mentor_name = mentor.get("name", "Mentor")
        mentor_bio = mentor.get("bio", "")
        mentor_skills = mentor.get("skills", [])
        rating = float(mentor.get("rating", 4.5))
        review_count = int(mentor.get("review_count", 0))
        level = int(mentor.get("level", 1))
        
        # Skill tokens & text
        skill_names = [s.get("title", "").lower() for s in mentor_skills if isinstance(s, dict)]
        skill_categories = [s.get("category", "").lower() for s in mentor_skills if isinstance(s, dict)]
        skill_tags = []
        for s in mentor_skills:
            if isinstance(s, dict) and "tags" in s and isinstance(s["tags"], list):
                skill_tags.extend([t.lower() for t in s["tags"]])

        mentor_text = f"{' '.join(skill_names)} {' '.join(skill_categories)} {' '.join(skill_tags)} {mentor_bio}".lower()
        mentor_tokens = tokenize(mentor_text)

        # 1. Skill Relevance Score (0.0 to 1.0)
        direct_matches = [s for s in learner_skills if any(s in m_skill for m_skill in skill_names + skill_tags)]
        token_similarity = calculate_jaccard_similarity(learner_tokens, mentor_tokens)
        
        # Weighted skill score: direct overlap heavily rewarded
        direct_match_ratio = len(direct_matches) / max(len(learner_skills), 1) if learner_skills else 0.5
        skill_score = (direct_match_ratio * 0.7) + (token_similarity * 0.3)
        skill_score = min(skill_score, 1.0)

        # 2. Rating & Reputation Score (0.0 to 1.0)
        rating_norm = min(max((rating - 3.0) / 2.0, 0.0), 1.0)
        review_boost = min(review_count / 10.0, 1.0) * 0.1
        reputation_score = min(rating_norm + review_boost, 1.0)

        # 3. Level & Experience Score (0.0 to 1.0)
        level_score = min(level / 5.0, 1.0)

        # 4. Budget Score
        credits_list = [s.get("hourly_credits", 15) for s in mentor_skills if isinstance(s, dict)]
        avg_credits = sum(credits_list) / len(credits_list) if credits_list else 15
        
        if max_credits is not None and max_credits > 0:
            if avg_credits <= max_credits:
                budget_score = 1.0
            else:
                diff = avg_credits - max_credits
                budget_score = max(0.2, 1.0 - (diff / 20.0))
        else:
            budget_score = 0.9

        composite_score = (
            (skill_score * 0.50) +
            (reputation_score * 0.25) +
            (level_score * 0.15) +
            (budget_score * 0.10)
        )

        if skill_score > 0 or token_similarity > 0.05:
            final_percentage = int(np.clip(composite_score * 100, 60, 99))
        else:
            final_percentage = int(np.clip(composite_score * 70, 40, 75))

        factors = []
        if direct_matches:
            factors.append(f"Expert in {', '.join([m.title() for m in direct_matches[:2]])}")
        elif skill_names:
            factors.append(f"Specialized in {skill_names[0].title()}")

        if rating >= 4.8:
            factors.append(f"⭐ {rating:.1f} Top-Rated Mentor ({review_count} reviews)")
        elif review_count > 0:
            factors.append(f"⭐ {rating:.1f} Verified Mentor")

        if level >= 3:
            factors.append(f"Level {level} Platform Scholar")

        if max_credits and avg_credits <= max_credits:
            factors.append(f"Within budget (~{int(avg_credits)} credits/hr)")

        matched_str = ', '.join([m.title() for m in direct_matches]) if direct_matches else (skill_names[0].title() if skill_names else "your topic")
        rationale = (
            f"{mentor_name} is an excellent match because of their deep mastery in {matched_str}. "
            f"With a {rating:.1f} star rating and proven mentorship track record, they can efficiently guide you from {target_level} to advanced proficiency."
        )

        suggested_topics = []
        if skill_names:
            for s_name in skill_names[:3]:
                suggested_topics.append(f"Hands-on {s_name.title()} Implementation")
                suggested_topics.append(f"Code Review & Best Practices for {s_name.title()}")
        else:
            suggested_topics = ["Conceptual Architecture & Strategy", "Project Setup & Live Debugging", "Career & Technical Guidance"]

        scored_mentors.append({
            "mentor_id": mentor.get("id") or mentor.get("_id"),
            "name": mentor_name,
            "email": mentor.get("email"),
            "avatar": mentor.get("avatar"),
            "headline": mentor.get("headline", ""),
            "rating": rating,
            "review_count": review_count,
            "level": level,
            "level_title": mentor.get("level_title", "Novice"),
            "hourly_credits": int(avg_credits),
            "match_percentage": final_percentage,
            "match_factors": factors,
            "rationale": rationale,
            "suggested_topics": suggested_topics[:3]
        })

    scored_mentors.sort(key=lambda x: x["match_percentage"], reverse=True)
    return scored_mentors
