from sqlalchemy import Column, String, BigInteger, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from app.core.database import Base

class UserContext(Base):
    __tablename__ = "user_contexts"
    
    telegram_chat_id = Column(BigInteger, primary_key=True)
    telegram_user_id = Column(BigInteger, nullable=False)
    telegram_username = Column(String(255), nullable=True)
    organiser_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), nullable=True)  # Linked user record
    event_id = Column(UUID(as_uuid=True), nullable=True)  # Current active event
    state = Column(String(50), nullable=False, default='start')  # ConversationState enum
    collected_data = Column(JSONB, nullable=True, default={})  # name, email, quantity, etc.
    payment_intent_id = Column(String(255), nullable=True)
    last_interaction_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        Index('idx_context_organiser', 'organiser_id', 'state'),
    )

