from pydantic import BaseModel, Field, model_validator
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime

class EventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str = Field(..., min_length=1)
    start_time: datetime
    end_time: Optional[datetime] = None
    venue_name: str = Field(..., min_length=1, max_length=255)
    location: Optional[str] = Field(None, max_length=255)
    seat_map_config: Optional[Dict[str, Any]] = None

    @model_validator(mode='after')
    def validate_end_time(self):
        """Ensure end_time is after start_time if provided"""
        if self.end_time and self.end_time <= self.start_time:
            raise ValueError('End time must be after start time')
        return self

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, min_length=1)
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    venue_name: Optional[str] = Field(None, min_length=1, max_length=255)
    location: Optional[str] = Field(None, max_length=255)
    seat_map_config: Optional[Dict[str, Any]] = None

    @model_validator(mode='after')
    def validate_end_time(self):
        """Ensure end_time is after start_time if both are provided"""
        if self.end_time and self.start_time and self.end_time <= self.start_time:
            raise ValueError('End time must be after start time')
        return self

class EventResponse(EventBase):
    id: UUID
    organiser_id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True

