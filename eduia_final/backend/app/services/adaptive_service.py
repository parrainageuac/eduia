"""Service d'apprentissage adaptatif — BKT et recommandations."""
import math
from datetime import datetime, timezone
from typing import Optional
from app.models.models import LearnerProfile


class MasteryTracker:
    P_LEARN  = 0.20
    P_FORGET = 0.05
    P_GUESS  = 0.10
    P_SLIP   = 0.08

    @classmethod
    def update(cls, prior: float, correct: bool) -> float:
        if correct:
            p_given_learned   = 1.0 - cls.P_SLIP
            p_given_unlearned = cls.P_GUESS
        else:
            p_given_learned   = cls.P_SLIP
            p_given_unlearned = 1.0 - cls.P_GUESS
        numerator   = p_given_learned * prior
        denominator = numerator + p_given_unlearned * (1.0 - prior)
        posterior   = numerator / denominator if denominator > 0 else prior
        updated     = posterior + (1.0 - posterior) * cls.P_LEARN
        return round(max(0.0, min(1.0, updated)), 4)

    @classmethod
    def apply_forgetting(cls, mastery: float, days_since: int) -> float:
        retention = math.exp(-days_since / 30.0)
        return round(mastery * retention, 4)


class AdaptiveLearningService:

    BADGE_RULES = [
        {"code": "first_session",  "name": "Premier pas",       "icon": "🚀", "description": "Première session complétée",       "rarity": "common",    "condition": lambda p: (p.total_sessions or 0) >= 1},
        {"code": "questions_100",  "name": "Curieux insatiable", "icon": "💡", "description": "100 questions posées",              "rarity": "common",    "condition": lambda p: (p.total_questions or 0) >= 100},
        {"code": "streak_7",       "name": "Semaine parfaite",   "icon": "🔥", "description": "7 jours consécutifs",              "rarity": "rare",      "condition": lambda p: (p.streak_days or 0) >= 7},
        {"code": "streak_30",      "name": "Mois de discipline", "icon": "🏆", "description": "30 jours consécutifs",             "rarity": "epic",      "condition": lambda p: (p.streak_days or 0) >= 30},
        {"code": "math_expert",    "name": "Expert Maths",       "icon": "⭐", "description": "Score ≥ 90% en mathématiques",    "rarity": "epic",      "condition": lambda p: (p.subject_scores or {}).get("mathematiques", 0) >= 0.90},
        {"code": "polyglot",       "name": "Polyglotte",         "icon": "🌍", "description": "Score ≥ 70% FR + EN",             "rarity": "rare",      "condition": lambda p: (p.subject_scores or {}).get("francais", 0) >= 0.70 and (p.subject_scores or {}).get("anglais", 0) >= 0.70},
        {"code": "perfect_score",  "name": "Score parfait",      "icon": "💎", "description": "100% à un exercice",              "rarity": "legendary", "condition": lambda p: False},
    ]

    def update_profile_after_interaction(self, profile: LearnerProfile, subject: str, topic: str, is_correct=None, score=None) -> LearnerProfile:
        profile.total_questions = (profile.total_questions or 0) + 1
        if is_correct is not None:
            mastery = dict(profile.concept_mastery or {})
            subject_mastery = dict(mastery.get(subject, {}))
            prior = subject_mastery.get(topic, 0.3)
            subject_mastery[topic] = MasteryTracker.update(prior, is_correct)
            mastery[subject] = subject_mastery
            profile.concept_mastery = mastery
            concepts = mastery.get(subject, {})
            if concepts:
                subject_scores = dict(profile.subject_scores or {})
                subject_scores[subject] = round(sum(concepts.values()) / len(concepts), 4)
                profile.subject_scores = subject_scores
        elif score is not None:
            subject_scores = dict(profile.subject_scores or {})
            current = subject_scores.get(subject, 0.5)
            subject_scores[subject] = round(0.2 * score + 0.8 * current, 4)
            profile.subject_scores = subject_scores

        now = datetime.now(timezone.utc)
        if profile.last_activity:
            days_gap = (now.date() - profile.last_activity.date()).days
            if days_gap == 1:
                profile.streak_days = (profile.streak_days or 0) + 1
            elif days_gap > 1:
                profile.streak_days = 1
        else:
            profile.streak_days = 1
        profile.last_activity = now
        profile.updated_at = now
        return profile

    def get_recommendations(self, profile: LearnerProfile, n: int = 5) -> list:
        recommendations = []
        mastery = profile.concept_mastery or {}
        scores  = profile.subject_scores  or {}
        for subject, concepts in mastery.items():
            for concept, value in concepts.items():
                if value < 0.50:
                    recommendations.append({"priority": "high", "subject": subject, "concept": concept, "score": value, "reason": f"Maîtrise à {int(value*100)}% — révision urgente", "action": f"Exercices sur {concept}"})
        for subject, score in scores.items():
            if 0.50 <= score < 0.70:
                recommendations.append({"priority": "medium", "subject": subject, "concept": None, "score": score, "reason": f"Score global {int(score*100)}% — peut progresser", "action": f"Renforcement en {subject}"})
        recommendations.sort(key=lambda r: ({"high": 0, "medium": 1, "low": 2}.get(r["priority"], 2), r["score"]))
        return recommendations[:n]

    def check_and_award_badges(self, profile: LearnerProfile, existing_badge_codes: list) -> list:
        new_badges = []
        for rule in self.BADGE_RULES:
            if rule["code"] not in existing_badge_codes:
                try:
                    if rule["condition"](profile):
                        new_badges.append({"code": rule["code"], "name": rule["name"], "icon": rule["icon"], "description": rule["description"], "rarity": rule["rarity"]})
                except Exception:
                    pass
        return new_badges

    def get_zpd_difficulty(self, mastery_score: float) -> str:
        if mastery_score < 0.30:   return "debutant"
        elif mastery_score < 0.55: return "intermediaire"
        elif mastery_score < 0.80: return "avance"
        else:                      return "expert"


adaptive_service = AdaptiveLearningService()
