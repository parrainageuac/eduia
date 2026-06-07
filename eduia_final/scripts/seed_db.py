"""
Script de peuplement initial.
Lance depuis le dossier backend : python ../scripts/seed_db.py
"""
import asyncio, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy import select
from app.models.models import Base, User, LearnerProfile, Badge
from app.core.security import hash_password

DATABASE_URL = "postgresql+asyncpg://eduia:strongpassword@localhost:5432/eduia_db"

BADGES = [
    {"code":"first_session",  "name":"Premier pas",       "icon":"🚀", "description":"Premiere session completee",    "rarity":"common"},
    {"code":"questions_100",  "name":"Curieux insatiable", "icon":"💡", "description":"100 questions posees",           "rarity":"common"},
    {"code":"streak_7",       "name":"Semaine parfaite",   "icon":"🔥", "description":"7 jours consecutifs",           "rarity":"rare"},
    {"code":"streak_30",      "name":"Mois de discipline", "icon":"🏆", "description":"30 jours consecutifs",          "rarity":"epic"},
    {"code":"math_expert",    "name":"Expert Maths",       "icon":"⭐", "description":"Score >= 90% en maths",         "rarity":"epic"},
    {"code":"polyglot",       "name":"Polyglotte",         "icon":"🌍", "description":"Score >= 70% FR + EN",          "rarity":"rare"},
    {"code":"perfect_score",  "name":"Score parfait",      "icon":"💎", "description":"100% a un exercice",           "rarity":"legendary"},
]

async def seed():
    engine = create_async_engine(DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Tables creees.")

    Session = async_sessionmaker(engine, expire_on_commit=False)
    async with Session() as db:
        for bd in BADGES:
            exists = await db.execute(select(Badge).where(Badge.code == bd["code"]))
            if not exists.scalar_one_or_none():
                db.add(Badge(**bd))
        print("Badges OK.")

        existing = await db.execute(select(User).where(User.email == "demo@eduia.app"))
        if not existing.scalar_one_or_none():
            user = User(email="demo@eduia.app", username="demo_eleve", hashed_pwd=hash_password("Demo1234!"), full_name="Eleve Demo", is_verified=True)
            db.add(user)
            await db.flush()
            db.add(LearnerProfile(
                user_id=user.id, school_level="lycee",
                preferred_subjects=["mathematiques","physique"],
                cognitive_style="visuel", total_questions=50, total_sessions=8, streak_days=3,
                subject_scores={"mathematiques":0.72,"physique":0.58,"biologie":0.80,"francais":0.45,"anglais":0.88},
                concept_mastery={"mathematiques":{"derivees":0.65,"integrales":0.40,"suites":0.78},"physique":{"mecanique":0.55,"electricite":0.45},"francais":{"participe_passe":0.30,"subjonctif":0.50}},
            ))
            print("Compte demo cree.")
        else:
            print("Compte demo existant — ignore.")

        await db.commit()

    print("\nBase de donnees prete !")
    print("   Email    : demo@eduia.app")
    print("   Password : Demo1234!")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(seed())
