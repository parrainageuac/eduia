from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.database import get_db
from app.core.security import hash_password, verify_password, create_access_token, get_current_user_id
from app.models.models import User, LearnerProfile
from app.schemas.chat import UserRegister, UserLogin, TokenResponse, UserOut
from app.core.config import settings

router = APIRouter()

@router.post("/register", response_model=UserOut)
async def register(body: UserRegister, db: AsyncSession = Depends(get_db)):
    r1 = await db.execute(select(User).where(User.email == body.email))
    if r1.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Cet email est deja utilise")
    r2 = await db.execute(select(User).where(User.username == body.username))
    if r2.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Ce nom d'utilisateur est deja pris")
    user = User(email=body.email, username=body.username, hashed_pwd=hash_password(body.password), full_name=body.full_name, is_verified=True)
    db.add(user)
    await db.flush()
    db.add(LearnerProfile(user_id=user.id))
    await db.commit()
    await db.refresh(user)
    return user

@router.post("/login", response_model=TokenResponse)
async def login(body: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(body.password, user.hashed_pwd):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Compte desactive")
    token = create_access_token({"sub": user.id})
    return TokenResponse(access_token=token, token_type="bearer", expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60)

@router.get("/me", response_model=UserOut)
async def get_me(user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    return user

@router.get("/verify")
async def verify_token(user_id: str = Depends(get_current_user_id)):
    return {"valid": True, "user_id": user_id}
