from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.organiser import Organiser
from app.models.event import Event
from app.schemas.pricing import PricingConfig, PricingConfigUpdate
from app.schemas.event import EventResponse
from app.api.v1.endpoints.auth import get_current_organiser
from uuid import UUID
import json

router = APIRouter()

@router.get("/events/{event_id}/pricing", response_model=PricingConfig)
async def get_pricing_config(
    event_id: UUID,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Get pricing configuration for an event"""
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organiser_id == current_organiser.id
    ).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Return existing pricing config or empty structure
    if event.seat_map_config and isinstance(event.seat_map_config, dict) and 'ticket_types' in event.seat_map_config:
        ticket_types = event.seat_map_config['ticket_types']
        # Ensure it's a list
        if isinstance(ticket_types, list):
            return PricingConfig(ticket_types=ticket_types)
    
    return PricingConfig(ticket_types=[])

@router.put("/events/{event_id}/pricing", response_model=EventResponse)
async def update_pricing_config(
    event_id: UUID,
    pricing_config: PricingConfigUpdate,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Update pricing configuration for an event"""
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organiser_id == current_organiser.id
    ).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Convert ticket types to dict format for JSONB storage
    ticket_types_data = [
        {
            "id": ticket_type.id if ticket_type.id else None,
            "name": ticket_type.name,
            "price": ticket_type.price,
            "description": ticket_type.description,
            "quantity_available": ticket_type.quantity_available
        }
        for ticket_type in pricing_config.ticket_types
    ]
    
    # Update or create seat_map_config
    # Create new dict to ensure SQLAlchemy detects the change
    if event.seat_map_config:
        updated_config = dict(event.seat_map_config)
        updated_config['ticket_types'] = ticket_types_data
        event.seat_map_config = updated_config
    else:
        event.seat_map_config = {'ticket_types': ticket_types_data}
    
    # Mark the field as modified for SQLAlchemy
    from sqlalchemy.orm.attributes import flag_modified
    flag_modified(event, 'seat_map_config')
    
    db.commit()
    db.refresh(event)
    
    return event

