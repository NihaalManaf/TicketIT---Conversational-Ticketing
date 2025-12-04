from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.organiser import Organiser
from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate, EventResponse
from app.api.v1.endpoints.auth import get_current_organiser
from uuid import UUID

router = APIRouter()

@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event(
    event_data: EventCreate,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Create a new event for the current organiser"""
    # Check if organiser already has an active event
    existing_event = db.query(Event).filter(
        Event.organiser_id == current_organiser.id
    ).first()
    
    if existing_event:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can only have one active event at a time. Please update or delete your existing event first."
        )
    
    new_event = Event(
        organiser_id=current_organiser.id,
        **event_data.model_dump()
    )
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    return new_event

@router.get("", response_model=EventResponse)
async def get_my_event(
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Get the current organiser's event"""
    event = db.query(Event).filter(
        Event.organiser_id == current_organiser.id
    ).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No event found. Create an event first."
        )
    
    return event

@router.get("/{event_id}", response_model=EventResponse)
async def get_event(
    event_id: UUID,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Get a specific event by ID (must belong to current organiser)"""
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organiser_id == current_organiser.id
    ).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    return event

@router.put("/{event_id}", response_model=EventResponse)
async def update_event(
    event_id: UUID,
    event_data: EventUpdate,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Update an event"""
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organiser_id == current_organiser.id
    ).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Get the final values for validation (use existing if not updated)
    final_start_time = event_data.start_time if event_data.start_time is not None else event.start_time
    final_end_time = event_data.end_time if event_data.end_time is not None else event.end_time
    
    # Validate end_time is after start_time if both exist
    if final_end_time and final_end_time <= final_start_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End time must be after start time"
        )
    
    # Update only provided fields
    update_data = event_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)
    
    db.commit()
    db.refresh(event)
    
    return event

@router.patch("/{event_id}", response_model=EventResponse)
async def partial_update_event(
    event_id: UUID,
    event_data: EventUpdate,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Partially update an event (same as PUT for now)"""
    return await update_event(event_id, event_data, current_organiser, db)

@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_event(
    event_id: UUID,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Delete an event"""
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organiser_id == current_organiser.id
    ).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    db.delete(event)
    db.commit()
    
    return None

