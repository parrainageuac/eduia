from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone
import json

from app.db.database import get_db
from app.core.security import get_current_user_id
from app.models.models import TutorSession, Message, LearnerProfile
from app.services.tutor_service import tutor_service
from app.services.adaptive_service import adaptive_service
from app.schemas.chat import ChatRequest, ChatResponse, SessionCreate, SessionResponse, MessageOut

router = APIRouter()

@router.post("/session", response_model=SessionResponse)
async def start_session(body: SessionCreate, user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    session = TutorSession(user_id=user_id, subject=body.subject, school_level=body.level, pedagogy_mode=body.mode)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return SessionResponse(session_id=session.id, subject=str(session.subject), level=str(session.school_level), mode=str(session.pedagogy_mode), started_at=session.started_at)

@router.post("/message", response_model=ChatResponse)
async def send_message(body: ChatRequest, user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TutorSession).where(TutorSession.id == body.session_id, TutorSession.user_id == user_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")

    history_result = await db.execute(
        select(Message).where(Message.session_id == body.session_id, Message.role != "system")
        .order_by(Message.created_at.desc()).limit(20)
    )
    history_msgs = history_result.scalars().all()
    conversation_history = [{"role": m.role, "content": m.content} for m in reversed(history_msgs)]

    profile_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = profile_result.scalar_one_or_none()
    profile_dict = {
        "subject_scores":  profile.subject_scores  if profile else {},
        "concept_mastery": profile.concept_mastery  if profile else {},
        "cognitive_style": profile.cognitive_style  if profile else "mixte",
    }

    db.add(Message(session_id=session.id, role="user", content=body.message))

    ai_response = await tutor_service.get_response(request=body, conversation_history=conversation_history, learner_profile=profile_dict)

    db.add(Message(session_id=session.id, role="assistant", content=ai_response))
    session.msg_count = (session.msg_count or 0) + 2
    await db.commit()

    return ChatResponse(session_id=session.id, message=ai_response, subject=str(session.subject), level=str(session.school_level), mode=str(session.pedagogy_mode))

@router.get("/stream")
async def stream_message(
    session_id: str = Query(...), message: str = Query(...),
    subject: str = Query(...), level: str = Query(...), mode: str = Query(default="explain"),
    user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db),
):
    profile_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = profile_result.scalar_one_or_none()
    profile_dict = {
        "subject_scores":  profile.subject_scores  if profile else {},
        "concept_mastery": profile.concept_mastery  if profile else {},
        "cognitive_style": profile.cognitive_style  if profile else "mixte",
    }
    request = ChatRequest(session_id=session_id, message=message, subject=subject, level=level, mode=mode)

    async def event_generator():
        full_response = []
        async for chunk in tutor_service.get_response_stream(request=request, conversation_history=[], learner_profile=profile_dict):
            yield chunk
            if chunk.startswith("data: ") and "[DONE]" not in chunk:
                try:
                    full_response.append(json.loads(chunk[6:]).get("text", ""))
                except Exception:
                    pass
        db.add(Message(session_id=session_id, role="user", content=message))
        db.add(Message(session_id=session_id, role="assistant", content="".join(full_response)))
        await db.commit()

    return StreamingResponse(event_generator(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

@router.get("/history/{session_id}", response_model=list[MessageOut])
async def get_history(session_id: str, user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    sess_result = await db.execute(select(TutorSession).where(TutorSession.id == session_id, TutorSession.user_id == user_id))
    if not sess_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Session introuvable")
    result = await db.execute(select(Message).where(Message.session_id == session_id, Message.role != "system").order_by(Message.created_at.asc()))
    return [MessageOut(id=m.id, role=m.role, content=m.content, created_at=m.created_at) for m in result.scalars().all()]

@router.delete("/session/{session_id}")
async def end_session(session_id: str, satisfaction: int = Query(default=None, ge=1, le=5), user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TutorSession).where(TutorSession.id == session_id, TutorSession.user_id == user_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")
    now = datetime.now(timezone.utc)
    session.ended_at = now
    if session.started_at:
        session.duration_sec = int((now - session.started_at).total_seconds())
    if satisfaction:
        session.satisfaction = satisfaction
    profile_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = profile_result.scalar_one_or_none()
    if profile:
        profile.total_sessions = (profile.total_sessions or 0) + 1
    await db.commit()
    return {"status": "session terminée", "duration_sec": session.duration_sec}
