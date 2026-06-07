from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List, Any
from datetime import datetime
from enum import Enum

class MessageRole(str, Enum):
    USER      = "user"
    ASSISTANT = "assistant"
    SYSTEM    = "system"

class UserRegister(BaseModel):
    email:     EmailStr
    username:  str = Field(min_length=3, max_length=50)
    password:  str = Field(min_length=8, max_length=100)
    full_name: Optional[str] = None

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v):
            raise ValueError("Le mot de passe doit contenir au moins une majuscule")
        if not any(c.isdigit() for c in v):
            raise ValueError("Le mot de passe doit contenir au moins un chiffre")
        return v

class UserLogin(BaseModel):
    email:    EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    expires_in:   int

class UserOut(BaseModel):
    id:         str
    email:      str
    username:   str
    full_name:  Optional[str]
    is_active:  bool
    created_at: datetime
    class Config:
        from_attributes = True

class SessionCreate(BaseModel):
    subject: str
    level:   str
    mode:    str = "explain"

class SessionResponse(BaseModel):
    session_id: str
    subject:    str
    level:      str
    mode:       str
    started_at: datetime

class ChatRequest(BaseModel):
    session_id: str
    message:    str = Field(min_length=1, max_length=2000)
    subject:    str
    level:      str
    mode:       str = "explain"

class ChatResponse(BaseModel):
    session_id: str
    message:    str
    subject:    str
    level:      str
    mode:       str

class MessageOut(BaseModel):
    id:         str
    role:       str
    content:    str
    created_at: datetime
    class Config:
        from_attributes = True

class ExerciseRequest(BaseModel):
    subject:    str
    level:      str
    topic:      str
    difficulty: Optional[str] = None

class ExerciseOut(BaseModel):
    id:            str
    subject:       str
    level:         str
    difficulty:    str
    topic:         str
    statement:     str
    hints:         List[str]
    concepts:      List[str]
    estimated_min: int
    class Config:
        from_attributes = True

class AttemptSubmit(BaseModel):
    exercise_id: str
    answer:      str = Field(min_length=1, max_length=5000)

class AttemptResult(BaseModel):
    exercise_id:        str
    score:              float
    correct:            bool
    partial:            bool
    feedback:           str
    errors:             List[str]
    concepts_to_review: List[str]
    positive_points:    List[str]

class SubjectScore(BaseModel):
    subject: str
    score:   float
    trend:   str

class Recommendation(BaseModel):
    priority: str
    subject:  str
    concept:  Optional[str]
    score:    float
    reason:   str
    action:   str

class BadgeOut(BaseModel):
    code:        str
    name:        str
    icon:        str
    description: str
    rarity:      str
    earned_at:   Optional[datetime]

class ProgressDashboard(BaseModel):
    total_sessions:  int
    total_questions: int
    streak_days:     int
    subject_scores:  List[SubjectScore]
    recent_sessions: List[Any]
    recommendations: List[Recommendation]
    badges:          List[BadgeOut]
    heatmap:         List[dict]

class QuizQuestion(BaseModel):
    id:       str
    question: str
    options:  List[str]
    subject:  str
    level:    str
    topic:    str

class QuizAnswer(BaseModel):
    question_id:  str
    answer_index: int = Field(ge=0, le=3)

class QuizResult(BaseModel):
    question_id:   str
    correct:       bool
    correct_index: int
    explanation:   str
    score_delta:   float
