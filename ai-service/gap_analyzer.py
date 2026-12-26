import re
from typing import Dict, Any, List

ROLE_SKILL_BENCHMARKS: Dict[str, Dict[str, List[str]]] = {
    "full-stack": {
        "critical": ["javascript", "typescript", "react", "node.js", "express", "mongodb", "rest api", "git", "html", "css", "tailwind"],
        "recommended": ["docker", "graphql", "socket.io", "webrtc", "redis", "next.js", "unit testing", "ci/cd", "jwt"]
    },
    "ai-ml": {
        "critical": ["python", "pytorch", "tensorflow", "scikit-learn", "numpy", "pandas", "data science", "machine learning", "deep learning"],
        "recommended": ["fastapi", "transformers", "hugging face", "vector database", "rag", "docker", "mlflow", "nlp", "computer vision"]
    },
    "devops": {
        "critical": ["linux", "docker", "kubernetes", "bash", "ci/cd", "git", "cloud", "aws", "terraform"],
        "recommended": ["prometheus", "grafana", "nginx", "ansible", "python", "helm", "security", "microservices"]
    }
}

def analyze_resume_gap(target_role: str, resume_text: str) -> Dict[str, Any]:
    """Analyzes resume text against target role skill benchmarks to find skill gaps and match score."""
    clean_role = target_role.lower() if target_role else "full-stack"
    clean_resume = resume_text.lower() if resume_text else ""

    role_key = "full-stack"
    if any(k in clean_role for k in ["ai", "machine learning", "data science", "python", "deep learning"]):
        role_key = "ai-ml"
    elif any(k in clean_role for k in ["cloud", "devops", "kubernetes", "docker", "infrastructure"]):
        role_key = "devops"

    benchmarks = ROLE_SKILL_BENCHMARKS[role_key]
    critical_skills = benchmarks["critical"]
    recommended_skills = benchmarks["recommended"]

    detected_critical = []
    missing_critical = []
    for skill in critical_skills:
        # Check whole-word or substring match
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, clean_resume):
            detected_critical.append(skill.title())
        else:
            missing_critical.append(skill.title())

    detected_recommended = []
    missing_recommended = []
    for skill in recommended_skills:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, clean_resume):
            detected_recommended.append(skill.title())
        else:
            missing_recommended.append(skill.title())

    all_detected = detected_critical + detected_recommended

    # Scoring: Critical skills carry 70% weight, recommended carry 30% weight
    crit_ratio = len(detected_critical) / len(critical_skills) if critical_skills else 0
    rec_ratio = len(detected_recommended) / len(recommended_skills) if recommended_skills else 0
    raw_score = (crit_ratio * 0.7) + (rec_ratio * 0.3)
    match_score = int(round(raw_score * 100))
    match_score = max(min(match_score, 100), 20 if clean_resume else 0)

    # Prioritized learning action plan
    learning_plan = []
    for i, missing in enumerate(missing_critical[:3], start=1):
        learning_plan.append({
            "step": i,
            "skill": missing,
            "urgency": "High Priority (Core Requirement)",
            "action": f"Master {missing} fundamentals and implement a production-grade component or pipeline.",
            "mentor_query": missing
        })
    for i, missing in enumerate(missing_recommended[:2], start=len(learning_plan) + 1):
        learning_plan.append({
            "step": i,
            "skill": missing,
            "urgency": "Medium Priority (Competitive Edge)",
            "action": f"Integrate {missing} into your portfolio project to stand out to senior technical reviewers.",
            "mentor_query": missing
        })

    return {
        "target_role": target_role.title() if target_role else "Full-Stack Web Developer",
        "match_score": match_score,
        "total_detected_skills": len(all_detected),
        "detected_skills": all_detected,
        "missing_critical_skills": missing_critical,
        "missing_recommended_skills": missing_recommended,
        "learning_plan": learning_plan,
        "skillswap_recommendations": [
            f"Search SkillSwap mentors for '{missing_critical[0]}'" if missing_critical else "Book a Mock Interview mentor",
            f"Practice live code review with a '{role_key.title()}' specialist",
            "Upload project milestone deliverables to the Community Resources hub for peer feedback"
        ]
    }
