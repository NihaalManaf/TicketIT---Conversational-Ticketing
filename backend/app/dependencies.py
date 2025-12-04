"""
Shared dependencies for API endpoints
"""
from fastapi import Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.v1.endpoints.auth import get_current_organiser
from app.models.organiser import Organiser

def get_db_session() -> Session:
    """Dependency for database session"""
    return Depends(get_db)

def get_current_organiser_dependency() -> Organiser:
    """Dependency for current authenticated organiser"""
    return Depends(get_current_organiser)

