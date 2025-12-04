from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import ENUM
import uuid
from app.core.database import Base
import enum

class PaymentStatus(str, enum.Enum):
    INITIATED = "initiated"
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    REFUNDED = "refunded"

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)
    event_id = Column(UUID(as_uuid=True), ForeignKey("events.id"), nullable=False, index=True)
    stripe_payment_intent_id = Column(String(255), unique=True, nullable=False, index=True)
    stripe_customer_id = Column(String(255), nullable=True)
    amount = Column(Integer, nullable=False)  # In cents
    currency = Column(String(3), default="usd", nullable=False)
    status = Column(ENUM(PaymentStatus), nullable=False, default=PaymentStatus.INITIATED, index=True)
    payment_metadata = Column("metadata", JSONB, nullable=True)  # Column name in DB is 'metadata', but Python attr is 'payment_metadata'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

