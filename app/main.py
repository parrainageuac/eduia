from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager
import logging

from app.api import auth, chat, progress, exercises, quiz
from app.core.config import settings
from app.db.database import engine, Base

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Démarrage EduIA Backend...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Base de données initialisée.")
    yield
    logger.info("Arrêt EduIA Backend.")

app = FastAPI(
    title="EduIA — Tuteur Intelligent",
    description="API backend pour l'application de tutorat IA adaptatif — GPT-4o-mini",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=settings.CORS_ORIGINS, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.add_middleware(GZipMiddleware, minimum_size=1000)

app.include_router(auth.router,      prefix="/api/auth",      tags=["Authentification"])
app.include_router(chat.router,      prefix="/api/chat",      tags=["Chat Tuteur"])
app.include_router(progress.router,  prefix="/api/progress",  tags=["Progression"])
app.include_router(exercises.router, prefix="/api/exercises", tags=["Exercices"])
app.include_router(quiz.router,      prefix="/api/quiz",      tags=["Quiz"])

@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "service": "EduIA Backend", "version": "1.0.0", "llm": "gpt-4o-mini"}

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
