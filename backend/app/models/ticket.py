from sqlalchemy import Column, String, Text, BigInteger, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import ENUM
import uuid
from app.core.database import Base
import enum

class TicketStatus(str, enum.Enum):
    VALID = "valid"
    USED = "used"
    VOID = "void"

class Ticket(Base):
    __tablename__ = "tickets"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_id = Column(UUID(as_uuid=True), ForeignKey("events.id"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    payment_id = Column(UUID(as_uuid=True), ForeignKey("payments.id"), nullable=False, index=True)
    ticket_code = Column(String(50), unique=True, nullable=False, index=True)
    s3_url = Column(Text, nullable=True)
    telegram_message_id = Column(BigInteger, nullable=True)
    status = Column(ENUM(TicketStatus), default=TicketStatus.VALID, nullable=False)
    seat_info = Column(JSONB, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

