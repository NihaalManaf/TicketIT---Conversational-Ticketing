"""
Telegram bot configuration and webhook endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import ProgrammingError, OperationalError
from app.core.database import get_db
from app.core.config import settings
from app.models.organiser import Organiser
from app.models.event import Event
from app.api.v1.endpoints.auth import get_current_organiser
from app.schemas.telegram import TelegramBotConfig, TelegramBotInfo
from app.services.telegram_service import TelegramService
from app.services.telegram_service_sync import TelegramServiceSync
from typing import Dict, Any
from uuid import UUID
import httpx
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/telegram/configure", response_model=TelegramBotInfo)
async def configure_telegram_bot(
    config: TelegramBotConfig,
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """
    Configure Telegram bot for the current organiser.
    Validates the bot token and stores it.
    """
    try:
        # Validate bot token by calling Telegram API
        # Using synchronous service as fallback due to httpx connection issues
        telegram_service_sync = TelegramServiceSync(config.bot_token)
        bot_info = telegram_service_sync.get_me()
        
        if not bot_info.get("ok"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid bot token"
            )
        
        bot_data = bot_info["result"]
        
        # Store bot token in organiser record
        try:
            current_organiser.telegram_bot_token = config.bot_token
            db.commit()
            db.refresh(current_organiser)
        except (ProgrammingError, OperationalError) as db_error:
            error_msg = str(db_error)
            if "telegram_bot_token" in error_msg.lower() or "column" in error_msg.lower():
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Database schema is missing the telegram_bot_token column. Please run the database migration: ALTER TABLE organisers ADD COLUMN telegram_bot_token VARCHAR(255);"
                )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database error: {str(db_error)}"
            )
        
        # Automatically set up webhook after successful configuration
        webhook_url = f"{settings.BASE_URL}{settings.API_V1_PREFIX}/telegram/webhook/{current_organiser.id}"
        try:
            webhook_result = telegram_service_sync.set_webhook(webhook_url)
            logger.info(f"Webhook automatically configured for organiser {current_organiser.id}: {webhook_url}")
        except Exception as webhook_error:
            # Log but don't fail - webhook can be set up manually later
            logger.warning(f"Failed to automatically set webhook: {str(webhook_error)}")
        
        return TelegramBotInfo(
            bot_username=bot_data.get("username"),
            bot_id=bot_data.get("id"),
            is_configured=True
        )
    except HTTPException:
        raise
    except (ConnectionError, TimeoutError) as e:
        # Network connectivity issues
        logger.error(f"Network error connecting to Telegram API: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Cannot connect to Telegram API. Please check your internet connection and try again. Error: {str(e)}"
        )
    except ValueError as e:
        # Handle invalid bot token format or Telegram API errors
        logger.error(f"Telegram API error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except httpx.HTTPStatusError as e:
        error_detail = f"Failed to validate bot token. HTTP {e.response.status_code}: {e.response.text if hasattr(e.response, 'text') else str(e)}"
        logger.error(f"Telegram API HTTP error: {error_detail}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_detail
        )
    except Exception as e:
        # Log the full error for debugging
        logger.error(f"Unexpected error configuring bot: {type(e).__name__}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error configuring bot: {type(e).__name__}: {str(e)}"
        )

@router.get("/telegram/info", response_model=TelegramBotInfo)
async def get_telegram_bot_info(
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Get current Telegram bot configuration"""
    if not current_organiser.telegram_bot_token:
        return TelegramBotInfo(is_configured=False)
    
    # Token exists in DB, so bot IS configured
    # Try to get bot details from Telegram API
    try:
        telegram_service_sync = TelegramServiceSync(current_organiser.telegram_bot_token)
        bot_info = telegram_service_sync.get_me()
        
        if bot_info.get("ok"):
            bot_data = bot_info["result"]
            return TelegramBotInfo(
                bot_username=bot_data.get("username"),
                bot_id=bot_data.get("id"),
                is_configured=True
            )
    except Exception as e:
        logger.warning(f"Could not fetch bot info from Telegram API: {e}")
    
    # Token exists but couldn't reach Telegram API - still configured
    return TelegramBotInfo(
        bot_username=None,
        bot_id=None,
        is_configured=True
    )

@router.post("/telegram/setup-webhook")
async def setup_webhook(
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """
    Set up Telegram webhook for the current organiser.
    This should be called after configuring the bot token.
    """
    if not current_organiser.telegram_bot_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please configure your bot token first"
        )
    
    try:
        # Construct webhook URL
        webhook_url = f"{settings.BASE_URL}{settings.API_V1_PREFIX}/telegram/webhook/{current_organiser.id}"
        
        # Set webhook via Telegram API (using sync service)
        telegram_service_sync = TelegramServiceSync(current_organiser.telegram_bot_token)
        result = telegram_service_sync.set_webhook(webhook_url)
        
        if not result.get("ok"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to set webhook: {result.get('description', 'Unknown error')}"
            )
        
        return {
            "ok": True,
            "webhook_url": webhook_url,
            "message": "Webhook configured successfully"
        }
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to set webhook: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error setting webhook: {str(e)}"
        )

@router.get("/telegram/webhook-url")
async def get_webhook_url(
    current_organiser: Organiser = Depends(get_current_organiser),
    db: Session = Depends(get_db)
):
    """Get the webhook URL for the current organiser"""
    webhook_url = f"{settings.BASE_URL}{settings.API_V1_PREFIX}/telegram/webhook/{current_organiser.id}"
    return {
        "webhook_url": webhook_url,
        "organiser_id": str(current_organiser.id),
        "instructions": "Set this URL as your Telegram bot webhook using the /telegram/setup-webhook endpoint or manually via Telegram Bot API"
    }

@router.post("/telegram/webhook/{organiser_id}")
async def telegram_webhook(
    organiser_id: UUID,
    update: Dict[str, Any],
    db: Session = Depends(get_db)
):
    """
    Webhook endpoint for receiving Telegram updates.
    Each organiser has their own webhook path.
    """
    # Find organiser by ID
    organiser = db.query(Organiser).filter(Organiser.id == organiser_id).first()
    if not organiser:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organiser not found"
        )
    
    if not organiser.telegram_bot_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Telegram bot not configured for this organiser"
        )
    
    # Process the webhook update
    message = update.get("message")
    if not message:
        return {"ok": True}
    
    chat_id = message["chat"]["id"]
    user_id = message["from"]["id"]
    username = message["from"].get("username")
    text = message.get("text", "")
    
    # Get organiser's active event
    event = db.query(Event).filter(
        Event.organiser_id == organiser.id
    ).first()
    
    if not event:
        # Send message that no event is available (sync service to avoid httpx issues)
        telegram_service_sync = TelegramServiceSync(organiser.telegram_bot_token)
        try:
            telegram_service_sync.send_message(
                chat_id=chat_id,
                text="Sorry, there are no active events at the moment. Please check back later!"
            )
        except Exception as e:
            logger.error(f"Failed to send Telegram message: {e}")
        return {"ok": True}
    
    # Handle commands
    if text.startswith("/"):
        if text == "/start":
            response_text = f"Hello! Welcome to {event.title}.\n\n{event.description}\n\nHow can I help you purchase tickets?"
        elif text == "/help":
            response_text = "I can help you purchase tickets for this event. Just tell me:\n- Your name\n- Your email\n- How many tickets you'd like"
        else:
            response_text = "I didn't understand that command. Try /help for assistance."
    else:
        # For now, send a simple response
        # TODO: Integrate with AI conversation handler
        response_text = f"Thanks for your message! I'm here to help you purchase tickets for {event.title}. Please use /help to see what information I need."
    
    # Send response (sync service to avoid httpx issues)
    telegram_service_sync = TelegramServiceSync(organiser.telegram_bot_token)
    try:
        telegram_service_sync.send_message(chat_id=chat_id, text=response_text)
    except Exception as e:
        logger.error(f"Failed to send Telegram message: {e}")
    
    return {"ok": True}

