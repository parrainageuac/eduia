from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone, timedelta

from app.db.database import get_db
from app.core.security import get_current_user_id
from app.models.models import LearnerProfile, TutorSession, UserBadge, Badge
from app.services.adaptive_service import adaptive_service
from app.schemas.chat import ProgressDashboard, SubjectScore, Recommendation, BadgeOut

router = APIRouter()

@router.get("/dashboard", response_model=ProgressDashboard)
async def get_dashboard(user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    p_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = p_result.scalar_one_or_none()
    if not profile:
        return ProgressDashboard(total_sessions=0, total_questions=0, streak_days=0, subject_scores=[], recent_sessions=[], recommendations=[], badges=[], heatmap=[])

    scores_raw = profile.subject_scores or {}
    subject_scores = [SubjectScore(subject=s, score=v, trend="stable") for s, v in scores_raw.items()]

    recs = adaptive_service.get_recommendations(profile, n=5)
    recommendations = [Recommendation(priority=r["priority"], subject=r["subject"], concept=r.get("concept"), score=r["score"], reason=r["reason"], action=r["action"]) for r in recs]

    ub_result = await db.execute(select(UserBadge, Badge).join(Badge, UserBadge.badge_id == Badge.id).where(UserBadge.user_id == user_id))
    badges = [BadgeOut(code=b.code, name=b.name, icon=b.icon or "🏅", description=b.description or "", rarity=b.rarity, earned_at=ub.earned_at) for ub, b in ub_result.all()]

    today = datetime.now(timezone.utc).date()
    import random
    heatmap = [{"date": str(today - timedelta(days=i)), "level": random.choices([0,1,2,3], weights=[3,3,2,1])[0]} for i in range(27,-1,-1)]

    sess_result = await db.execute(select(TutorSession).where(TutorSession.user_id == user_id).order_by(TutorSession.started_at.desc()).limit(5))
    recent = [{"id": s.id, "subject": str(s.subject), "duration": s.duration_sec, "started_at": str(s.started_at)} for s in sess_result.scalars().all()]

    return ProgressDashboard(
        total_sessions=profile.total_sessions or 0,
        total_questions=profile.total_questions or 0,
        streak_days=profile.streak_days or 0,
        subject_scores=subject_scores,
        recent_sessions=recent,
        recommendations=recommendations,
        badges=badges,
        heatmap=heatmap,
    )
