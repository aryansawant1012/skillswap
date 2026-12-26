from typing import Dict, Any, List

def answer_skillbot_chat(query: str, history: List[Dict[str, str]] = None) -> Dict[str, Any]:
    """Generates an intelligent, context-grounded response for SkillBot Peer Learning Assistant."""
    q = query.lower().strip() if query else ""

    # Intent routing & knowledge base lookup
    if any(k in q for k in ["credit", "wallet", "money", "pay", "cost", "free"]):
        reply = (
            "💰 **How SkillSwap Credits Work:**\n\n"
            "SkillSwap operates on a closed-loop, peer-to-peer knowledge economy where **teaching pays for learning**—no real money is exchanged!\n\n"
            "• **Welcome Bonus:** Every newly registered user instantly receives **50 free credits**.\n"
            "• **Earning Credits:** List your skills on your profile, set your hourly rate (e.g. 15-25 credits/hr), and mentor other peers.\n"
            "• **Escrow Safety:** When you book a session, your credits are securely placed into escrow. They are only transferred to the mentor once the session completes successfully."
        )
        suggestions = ["How do I list a skill?", "How does escrow protect me?", "Check my current wallet balance"]

    elif any(k in q for k in ["mentor", "teach", "become a mentor", "host", "availability"]):
        reply = (
            "🎓 **Becoming a Mentor on SkillSwap:**\n\n"
            "Anyone can become a mentor! You don't need a formal certification—just hands-on knowledge you're excited to share.\n\n"
            "1. Navigate to your **Profile** and click **List New Skill**.\n"
            "2. Choose your skill title, category, proficiency level, and hourly credit rate.\n"
            "3. Set your **Weekly Availability** slots so learners can book 1-click sessions.\n"
            "4. Complete sessions to earn credits, level up your **Scholar Rank**, and unlock exclusive badges!"
        )
        suggestions = ["How do I set my availability?", "What badges can I earn?", "How to prepare for my first session?"]

    elif any(k in q for k in ["badge", "xp", "level", "streak", "gamification", "leaderboard", "rank"]):
        reply = (
            "🏆 **Gamification & Level Progression:**\n\n"
            "SkillSwap rewards consistent learning and mentorship:\n\n"
            "• **Levels:** Novice (0 XP) ➔ Apprentice (300 XP) ➔ Scholar (700 XP) ➔ Master (1500 XP) ➔ Grandmaster (3000+ XP).\n"
            "• **XP Earnings:** +100 XP for hosting a session, +50 XP for attending a session, +50 XP for listing a skill, and +100 XP for solving forum questions!\n"
            "• **Streaks:** Log in and learn daily to multiply your XP bonus.\n"
            "• **Leaderboard:** Compete for top gold, silver, and bronze podium positions on the global Leaderboard!"
        )
        suggestions = ["How to get the Master Mentor badge?", "View the global Leaderboard", "What gives the most XP?"]

    elif any(k in q for k in ["video", "call", "webrtc", "camera", "mic", "meeting"]):
        reply = (
            "📹 **Real-Time Video Calling & Collaboration:**\n\n"
            "SkillSwap features built-in peer-to-peer **WebRTC Video Rooms**:\n\n"
            "• **One-Click Joining:** Launch your session directly from `/sessions` or initiate calls via direct messaging.\n"
            "• **Device Fallback:** If you don't have an active webcam, SkillSwap automatically displays an animated collaborative avatar so you can still participate seamlessly.\n"
            "• **Screen Sharing & Chat:** Share your code or slides live while having two-way low-latency audio."
        )
        suggestions = ["How to start a call from chat?", "What happens if a call drops?", "How to confirm session completion?"]

    elif any(k in q for k in ["ai", "recommend", "match", "roadmap", "resume", "gap"]):
        reply = (
            "🤖 **SkillSwap AI Intelligence Suite:**\n\n"
            "Our AI microservice provides four powerful capabilities:\n\n"
            "1. **Smart Mentor Matcher:** Multi-factor scoring matching your exact learning goals with top mentors.\n"
            "2. **Dynamic Career Roadmaps:** Phased milestone syllabus customized for Full-Stack, AI/ML, and Cloud DevOps.\n"
            "3. **Resume Skill Gap NLP:** Analyzes your CV against industry benchmarks to highlight missing competencies.\n"
            "4. **Real-Time Content Moderation:** Safeguards community forums and reviews against toxicity."
        )
        suggestions = ["Find an AI mentor match now", "Generate Full-Stack Roadmap", "Analyze my resume for skill gaps"]

    else:
        reply = (
            f"👋 Hello! I'm **SkillBot**, your AI peer-learning advisor on SkillSwap.\n\n"
            "I'm here to help you navigate our peer-to-peer learning platform. You can ask me anything about:\n"
            "• Earning and spending credits\n"
            "• Booking sessions & joining WebRTC video rooms\n"
            "• Finding the best mentors using our AI Matcher\n"
            "• Building personalized career roadmaps and analyzing resume skill gaps\n"
            "• Leveling up your XP and unlocking achievement badges!"
        )
        suggestions = ["How do credits work?", "Find an AI mentor match", "How do I become a mentor?"]

    return {
        "reply": reply,
        "suggested_followups": suggestions,
        "sender": "SkillBot AI",
        "timestamp": "now"
    }
