from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token
from app.models.organiser import Organiser
from app.schemas.auth import Token, OrganiserLogin, OrganiserRegister, OrganiserResponse
from datetime import timedelta
from app.core.config import settings

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")

def get_organiser_by_email(db: Session, email: str) -> Organiser:
    """Get organiser by email"""
    return db.query(Organiser).filter(Organiser.email == email).first()

def authenticate_organiser(db: Session, email: str, password: str) -> Organiser:
    """Authenticate an organiser"""
    organiser = get_organiser_by_email(db, email)
    if not organiser:
        return None
    if not verify_password(password, organiser.hashed_password):
        return None
    return organiser

def get_current_organiser(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> Organiser:
    """Get current authenticated organiser from JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    
    organiser_id: str = payload.get("sub")
    if organiser_id is None:
        raise credentials_exception
    
    organiser = db.query(Organiser).filter(Organiser.id == organiser_id).first()
    if organiser is None:
        raise credentials_exception
    
    return organiser

@router.post("/register", response_model=OrganiserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    organiser_data: OrganiserRegister,
    db: Session = Depends(get_db)
):
    """Register a new organiser"""
    # Check if email already exists
    existing_organiser = get_organiser_by_email(db, organiser_data.email)
    if existing_organiser:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new organiser
    hashed_password = get_password_hash(organiser_data.password)
    new_organiser = Organiser(
        email=organiser_data.email,
        hashed_password=hashed_password,
        company_name=organiser_data.company_name
    )
    
    db.add(new_organiser)
    db.commit()
    db.refresh(new_organiser)
    
    return new_organiser

@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """Login and get access token"""
    organiser = authenticate_organiser(db, form_data.username, form_data.password)
    if not organiser:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(organiser.id)},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login/json", response_model=Token)
async def login_json(
    login_data: OrganiserLogin,
    db: Session = Depends(get_db)
):
    """Login with JSON body (alternative to form data)"""
    organiser = authenticate_organiser(db, login_data.email, login_data.password)
    if not organiser:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(organiser.id)},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=OrganiserResponse)
async def get_current_user_info(
    current_organiser: Organiser = Depends(get_current_organiser)
):
    """Get current authenticated organiser information"""
    return current_organiser

