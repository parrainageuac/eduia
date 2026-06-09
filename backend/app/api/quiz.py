from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import json, re, uuid
from openai import AsyncOpenAI

from app.db.database import get_db
from app.core.security import get_current_user_id
from app.core.config import settings
from app.models.models import LearnerProfile
from app.services.adaptive_service import adaptive_service
from app.schemas.chat import QuizQuestion, QuizAnswer, QuizResult

router = APIRouter()

LEVEL_QUIZ_RULES = {
    "primaire":   "Question tres simple avec vocabulaire d'enfant de 6-11 ans. Les 4 options doivent etre des nombres ou mots simples. Pas de calcul complexe.",
    "college":    "Question de niveau BEPC. Les mauvaises reponses doivent correspondre aux erreurs classiques des eleves de college.",
    "lycee":      "Question de niveau Baccalaureat. Necessite de la reflexion. Les distracteurs doivent etre plausibles pour un lyceeen.",
    "universite": "Question de niveau universite. Conceptuelle et rigoureuse. Les distracteurs doivent refleter des misconceptions academiques.",
}

@router.get("/generate", response_model=QuizQuestion)
async def generate_quiz(
    subject: str, level: str, topic: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    level_rule = LEVEL_QUIZ_RULES.get(level, LEVEL_QUIZ_RULES["lycee"])

    prompt = f"""Tu es un professeur expert qui cree des QCM pedagogiques en {subject}.

REGLES POUR LE NIVEAU {level.upper()} :
{level_rule}

PARAMETRES :
- Matiere : {subject}
- Niveau : {level}
- Theme : {topic}
- Contexte : eleves camerounais/africains

EXIGENCES DE QUALITE :
- La question doit tester la COMPREHENSION, pas juste la memorisation
- Les 3 mauvaises reponses (distracteurs) doivent etre des erreurs REELLES que font les eleves
- L'explication doit expliquer POURQUOI chaque mauvaise reponse est incorrecte
- Utilise des exemples camerounais/africains si pertinent

Retourne UNIQUEMENT ce JSON valide :
{{
  "question": "La question complete et claire",
  "options": [
    "Option A (peut etre la bonne ou mauvaise)",
    "Option B",
    "Option C",
    "Option D"
  ],
  "correct_index": 0,
  "explanation": "Explication complete : pourquoi la bonne reponse est correcte ET pourquoi chaque mauvaise reponse est incorrecte. Minimum 2 phrases."
}}

correct_index = 0 signifie que l'Option A est correcte (0=A, 1=B, 2=C, 3=D)"""

    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=600,
        temperature=0.6,
    )
    raw = response.choices[0].message.content
    try:
        clean = re.sub(r"```json|```", "", raw).strip()
        data = json.loads(clean)
    except Exception:
        data = {
            "question": f"Question sur {topic} niveau {level}",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correct_index": 0,
            "explanation": "Voir le cours correspondant.",
        }

    qid = f"{str(uuid.uuid4())}|{data.get('correct_index', 0)}|{data.get('explanation', '')[:150]}"
    return QuizQuestion(
        id=qid, question=data["question"],
        options=data.get("options", ["A","B","C","D"]),
        subject=subject, level=level, topic=topic,
    )


@router.post("/answer", response_model=QuizResult)
async def answer_quiz(
    body: QuizAnswer,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    parts = body.question_id.split("|", 2)
    correct_index = int(parts[1]) if len(parts) > 1 else 0
    explanation   = parts[2] if len(parts) > 2 else "Voir le cours."
    is_correct    = body.answer_index == correct_index

    p_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = p_result.scalar_one_or_none()
    if profile:
        adaptive_service.update_profile_after_interaction(
            profile, subject="general", topic="quiz", is_correct=is_correct
        )
        await db.commit()

    return QuizResult(
        question_id=body.question_id, correct=is_correct,
        correct_index=correct_index, explanation=explanation, score_delta=0.0,
    )
