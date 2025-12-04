from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID

class TicketType(BaseModel):
    id: Optional[str] = None  # Client-side ID for frontend
    name: str = Field(..., min_length=1, max_length=100)
    price: int = Field(..., gt=0, description="Price in cents")
    description: Optional[str] = Field(None, max_length=500)
    quantity_available: Optional[int] = Field(None, gt=0, description="Number of tickets available")

class PricingConfig(BaseModel):
    ticket_types: List[TicketType] = Field(..., min_length=1, description="At least one ticket type required")

class PricingConfigUpdate(BaseModel):
    ticket_types: List[TicketType] = Field(..., min_length=1)

