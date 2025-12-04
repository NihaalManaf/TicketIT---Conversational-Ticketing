from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    organiser_id: Optional[UUID] = None

class OrganiserLogin(BaseModel):
    email: EmailStr
    password: str

class OrganiserRegister(BaseModel):
    email: EmailStr
    password: str
    company_name: Optional[str] = None

class OrganiserResponse(BaseModel):
    id: UUID
    email: str
    company_name: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

