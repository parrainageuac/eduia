from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey, JSON, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import uuid
import enum
from app.db.database import Base

def utcnow():
    return datetime.now(timezone.utc)

def new_uuid():
    return str(uuid.uuid4())

class SchoolLevel(str, enum.Enum):
    PRIMAIRE   = "primaire"
    COLLEGE    = "college"
    LYCEE      = "lycee"
    UNIVERSITE = "universite"

class Subject(str, enum.Enum):
    MATHEMATIQUES = "mathematiques"
    PHYSIQUE      = "physique"
    BIOLOGIE      = "biologie"
    CHIMIE        = "chimie"
    FRANCAIS      = "francais"
    ANGLAIS       = "anglais"
    HISTOIRE      = "histoire"
    GEOGRAPHIE    = "geographie"
    INFORMATIQUE  = "informatique"

class PedagogyMode(str, enum.Enum):
    EXPLAIN  = "explain"
    EXERCISE = "exercise"
    QUIZ     = "quiz"
    SOCRATIC = "socratic"

class DifficultyLevel(str, enum.Enum):
    DEBUTANT      = "debutant"
    INTERMEDIAIRE = "intermediaire"
    AVANCE        = "avance"
    EXPERT        = "expert"

class User(Base):
    __tablename__ = "users"
    id          = Column(String, primary_key=True, default=new_uuid)
    email       = Column(String(255), unique=True, nullable=False, index=True)
    username    = Column(String(100), unique=True, nullable=False)
    hashed_pwd  = Column(String(255), nullable=False)
    full_name   = Column(String(200))
    is_active   = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at  = Column(DateTime(timezone=True), default=utcnow)
    updated_at  = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    profile     = relationship("LearnerProfile", back_populates="user", uselist=False)
    sessions    = relationship("TutorSession", back_populates="user")
    user_badges = relationship("UserBadge", back_populates="user")

class LearnerProfile(Base):
    __tablename__ = "learner_profiles"
    id                 = Column(String, primary_key=True, default=new_uuid)
    user_id            = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    school_level       = Column(SAEnum(SchoolLevel), default=SchoolLevel.LYCEE)
    preferred_subjects = Column(JSON, default=list)
    cognitive_style    = Column(String(50), default="mixte")
    avg_session_min    = Column(Integer, default=30)
    total_questions    = Column(Integer, default=0)
    total_sessions     = Column(Integer, default=0)
    streak_days        = Column(Integer, default=0)
    last_activity      = Column(DateTime(timezone=True))
    subject_scores     = Column(JSON, default=dict)
    concept_mastery    = Column(JSON, default=dict)
    pedagogy_prefs     = Column(JSON, default=dict)
    created_at         = Column(DateTime(timezone=True), default=utcnow)
    updated_at         = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    user = relationship("User", back_populates="profile")

class TutorSession(Base):
    __tablename__ = "sessions"
    id             = Column(String, primary_key=True, default=new_uuid)
    user_id        = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    subject        = Column(SAEnum(Subject), nullable=False)
    school_level   = Column(SAEnum(SchoolLevel), nullable=False)
    pedagogy_mode  = Column(SAEnum(PedagogyMode), default=PedagogyMode.EXPLAIN)
    started_at     = Column(DateTime(timezone=True), default=utcnow)
    ended_at       = Column(DateTime(timezone=True), nullable=True)
    duration_sec   = Column(Integer, default=0)
    msg_count      = Column(Integer, default=0)
    satisfaction   = Column(Integer, nullable=True)
    topics_covered = Column(JSON, default=list)
    performance    = Column(Float, nullable=True)
    user     = relationship("User", back_populates="sessions")
    messages = relationship("Message", back_populates="session")

class Message(Base):
    __tablename__ = "messages"
    id         = Column(String, primary_key=True, default=new_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False, index=True)
    role       = Column(String(20), nullable=False)
    content    = Column(Text, nullable=False)
    tokens_used = Column(Integer, default=0)
    rag_used   = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    session = relationship("TutorSession", back_populates="messages")

class Exercise(Base):
    __tablename__ = "exercises"
    id            = Column(String, primary_key=True, default=new_uuid)
    subject       = Column(SAEnum(Subject), nullable=False, index=True)
    school_level  = Column(SAEnum(SchoolLevel), nullable=False)
    difficulty    = Column(SAEnum(DifficultyLevel), nullable=False)
    topic         = Column(String(200), nullable=False)
    statement     = Column(Text, nullable=False)
    solution      = Column(Text, nullable=False)
    hints         = Column(JSON, default=list)
    concepts      = Column(JSON, default=list)
    estimated_min = Column(Integer, default=10)
    created_at    = Column(DateTime(timezone=True), default=utcnow)
    attempts = relationship("ExerciseAttempt", back_populates="exercise")

class ExerciseAttempt(Base):
    __tablename__ = "exercise_attempts"
    id          = Column(String, primary_key=True, default=new_uuid)
    user_id     = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    exercise_id = Column(String, ForeignKey("exercises.id"), nullable=False)
    answer      = Column(Text)
    score       = Column(Float, nullable=True)
    feedback    = Column(Text)
    hints_used  = Column(Integer, default=0)
    time_sec    = Column(Integer, default=0)
    completed   = Column(Boolean, default=False)
    created_at  = Column(DateTime(timezone=True), default=utcnow)
    exercise = relationship("Exercise", back_populates="attempts")

class Badge(Base):
    __tablename__ = "badges"
    id          = Column(String, primary_key=True, default=new_uuid)
    code        = Column(String(50), unique=True, nullable=False)
    name        = Column(String(100), nullable=False)
    description = Column(Text)
    icon        = Column(String(10))
    condition   = Column(JSON)
    rarity      = Column(String(20), default="common")
    user_badges = relationship("UserBadge", back_populates="badge")

class UserBadge(Base):
    __tablename__ = "user_badges"
    id        = Column(String, primary_key=True, default=new_uuid)
    user_id   = Column(String, ForeignKey("users.id"), nullable=False)
    badge_id  = Column(String, ForeignKey("badges.id"), nullable=False)
    earned_at = Column(DateTime(timezone=True), default=utcnow)
    user  = relationship("User", back_populates="user_badges")
    badge = relationship("Badge", back_populates="user_badges")
