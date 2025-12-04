from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

class Organiser(BaseModel):
    id: UUID
    email: str
    company_name: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

