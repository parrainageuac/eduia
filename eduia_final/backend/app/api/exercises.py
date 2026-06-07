from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import json, re, uuid
from openai import AsyncOpenAI

from app.db.database import get_db
from app.core.security import get_current_user_id
from app.core.config import settings
from app.models.models import Exercise, ExerciseAttempt, LearnerProfile
from app.services.tutor_service import tutor_service
from app.services.adaptive_service import adaptive_service
from app.schemas.chat import ExerciseRequest, ExerciseOut, AttemptSubmit, AttemptResult

router = APIRouter()

LEVEL_CONSTRAINTS = {
    "primaire":   "operations simples, JAMAIS de lettres inconnues, resultats < 1000, enonce avec histoire concrete",
    "college":    "equations 1er degre max, Pythagore, proportionnalite, fractions, statistiques simples",
    "lycee":      "equations 2nd degre, derivees, integrales simples, probabilites, vecteurs, justification obligatoire",
    "universite": "demonstrations formelles, notations academiques, rigueur mathematique complete",
}

SUBJECT_TIPS = {
    "mathematiques": "Inclure l'enonce, les donnees, l'inconnue. Solution avec toutes les etapes.",
    "physique":      "Rappeler la formule utilisee. Verifier les unites. Schema si necessaire.",
    "biologie":      "Utiliser la nomenclature correcte. Lier structure et fonction.",
    "chimie":        "Equilibrer les equations. Preciser les etats (s/l/g/aq).",
    "francais":      "Enonce clair avec texte ou phrase a analyser/corriger si necessaire.",
    "anglais":       "Enonce en anglais. Solution avec regles grammaticales expliquees.",
    "histoire":      "Enonce avec contexte historique. Solution avec dates, acteurs, causes, consequences.",
    "informatique":  "Enonce avec specification precise. Solution avec code commente et tests.",
    "geographie":    "Enonce avec donnees geographiques precises. Exemples africains/camerounais preferables.",
}

@router.post("/generate", response_model=ExerciseOut)
async def generate_exercise(
    body: ExerciseRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    p_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = p_result.scalar_one_or_none()
    mastery = 0.5
    if profile and profile.concept_mastery:
        concepts = profile.concept_mastery.get(body.subject, {})
        if concepts:
            mastery = sum(concepts.values()) / len(concepts)
    difficulty = body.difficulty or adaptive_service.get_zpd_difficulty(mastery)

    level_constraint = LEVEL_CONSTRAINTS.get(body.level, LEVEL_CONSTRAINTS["lycee"])
    subject_tip      = SUBJECT_TIPS.get(body.subject, "Exercice standard.")

    prompt = f"""Tu es un professeur expert en {body.subject} qui cree des exercices
pour des eleves de niveau {body.level} au Cameroun.

CONTRAINTES OBLIGATOIRES POUR LE NIVEAU {body.level.upper()} :
{level_constraint}

CONSEILS SPECIFIQUES POUR {body.subject.upper()} :
{subject_tip}

PARAMETRES :
- Theme : {body.topic}
- Difficulte : {difficulty} (calibree sur la Zone Proximale de Developpement)
- L'exercice doit etre PRECISEMENT au bon niveau — ni trop simple ni trop difficile
- Utilise de preference des exemples camerounais/africains si pertinent

Genere UN exercice realiste et pedagogique.

Retourne UNIQUEMENT ce JSON valide (sans texte avant ou apres) :
{{
  "statement": "Enonce complet, clair, avec TOUTES les donnees necessaires pour resoudre",
  "solution": "Solution DETAILLEE avec toutes les etapes justifiees, pas a pas",
  "hints": [
    "Indice 1 : identifie le type de probleme et les donnees",
    "Indice 2 : rappel de la formule ou methode a utiliser",
    "Indice 3 : indication sur la premiere etape de resolution"
  ],
  "concepts": ["concept_principal", "concept_secondaire"],
  "estimated_min": 10
}}"""

    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=900,
        temperature=0.5,
    )
    raw = response.choices[0].message.content

    try:
        clean = re.sub(r"```json|```", "", raw).strip()
        data = json.loads(clean)
    except Exception:
        data = {
            "statement": f"Exercice sur {body.topic} — niveau {body.level}",
            "solution": "Solution en cours de generation...",
            "hints": ["Analysez l'enonce", "Identifiez les donnees", "Appliquez la methode"],
            "concepts": [body.topic],
            "estimated_min": 10,
        }

    exercise = Exercise(
        subject=body.subject, school_level=body.level, difficulty=difficulty,
        topic=body.topic, statement=data["statement"], solution=data["solution"],
        hints=data.get("hints", []), concepts=data.get("concepts", []),
        estimated_min=data.get("estimated_min", 10),
    )
    db.add(exercise)
    await db.commit()
    await db.refresh(exercise)

    return ExerciseOut(
        id=exercise.id,
        subject=str(exercise.subject),
        level=str(exercise.school_level),
        difficulty=str(exercise.difficulty),
        topic=exercise.topic,
        statement=exercise.statement,
        hints=exercise.hints or [],
        concepts=exercise.concepts or [],
        estimated_min=exercise.estimated_min,
    )


@router.post("/submit", response_model=AttemptResult)
async def submit_answer(
    body: AttemptSubmit,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    ex_result = await db.execute(select(Exercise).where(Exercise.id == body.exercise_id))
    exercise = ex_result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercice introuvable")

    analysis = await tutor_service.analyze_answer(
        exercise.statement, body.answer, exercise.solution,
        str(exercise.subject), str(exercise.school_level)
    )

    attempt = ExerciseAttempt(
        user_id=user_id, exercise_id=exercise.id, answer=body.answer,
        score=analysis.get("score", 0.5), feedback=analysis.get("feedback", ""),
        completed=True,
    )
    db.add(attempt)

    p_result = await db.execute(select(LearnerProfile).where(LearnerProfile.user_id == user_id))
    profile = p_result.scalar_one_or_none()
    if profile and exercise.concepts:
        for concept in exercise.concepts[:2]:
            adaptive_service.update_profile_after_interaction(
                profile, subject=str(exercise.subject),
                topic=concept, is_correct=analysis.get("correct", False)
            )
    await db.commit()

    return AttemptResult(
        exercise_id=exercise.id,
        score=analysis.get("score", 0.5),
        correct=analysis.get("correct", False),
        partial=analysis.get("partial", False),
        feedback=analysis.get("feedback", ""),
        errors=analysis.get("errors", []),
        concepts_to_review=analysis.get("concepts_to_review", []),
        positive_points=analysis.get("positive_points", []),
    )
