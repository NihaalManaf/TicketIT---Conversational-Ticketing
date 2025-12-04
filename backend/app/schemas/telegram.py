"""
Pydantic schemas for Telegram bot configuration
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from uuid import UUID

class TelegramBotConfig(BaseModel):
    """Schema for bot configuration"""
    bot_token: str = Field(..., min_length=1, description="Telegram bot token from @BotFather")
    
    class Config:
        json_schema_extra = {
            "example": {
                "bot_token": "1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
            }
        }

class TelegramBotInfo(BaseModel):
    """Schema for bot information response"""
    bot_username: Optional[str] = None
    bot_id: Optional[int] = None
    is_configured: bool = False
    
    class Config:
        json_schema_extra = {
            "example": {
                "bot_username": "my_event_bot",
                "bot_id": 123456789,
                "is_configured": True
            }
        }

class TelegramWebhookUpdate(BaseModel):
    """Schema for Telegram webhook update"""
    update_id: int
    message: Optional[Dict] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "update_id": 123456789,
                "message": {
                    "message_id": 1,
                    "from": {
                        "id": 123456789,
                        "is_bot": False,
                        "first_name": "John",
                        "username": "john_doe"
                    },
                    "chat": {
                        "id": 123456789,
                        "type": "private"
                    },
                    "date": 1234567890,
                    "text": "Hello"
                }
            }
        }

