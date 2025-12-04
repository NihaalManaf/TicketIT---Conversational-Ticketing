from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class Organiser(Base):
    __tablename__ = "organisers"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    company_name = Column(String(255), nullable=True)
    api_key = Column(String(64), unique=True, nullable=True)
    telegram_bot_token = Column(String(255), nullable=True)  # Telegram bot token for this organiser
    created_at = Column(DateTime(timezone=True), server_default=func.now())

