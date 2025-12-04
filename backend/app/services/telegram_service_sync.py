"""
Synchronous Telegram Bot Service (fallback)
Uses requests library instead of httpx for better compatibility
"""
import requests
from typing import Optional, Dict, Any

class TelegramServiceSync:
    """Synchronous service for interacting with Telegram Bot API"""
    
    BASE_URL = "https://api.telegram.org/bot"
    
    def __init__(self, bot_token: str):
        if not bot_token:
            raise ValueError("Bot token is required")
        self.bot_token = bot_token
        self.api_url = f"{self.BASE_URL}{bot_token}"
        self.session = requests.Session()
        self.session.timeout = (10.0, 30.0)  # (connect, read) timeout
    
    def get_me(self) -> Dict[str, Any]:
        """Get bot information"""
        try:
            response = self.session.get(f"{self.api_url}/getMe", timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.ConnectionError as e:
            raise ConnectionError(f"Failed to connect to Telegram API: {str(e)}")
        except requests.exceptions.Timeout as e:
            raise TimeoutError(f"Request to Telegram API timed out: {str(e)}")
        except requests.exceptions.HTTPError as e:
            # Telegram API returns error details in the response
            try:
                error_data = e.response.json()
                error_description = error_data.get("description", str(e))
                raise ValueError(f"Telegram API error: {error_description}")
            except:
                raise ValueError(f"Telegram API error: HTTP {e.response.status_code}")
    
    def send_message(
        self,
        chat_id: int,
        text: str,
        parse_mode: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send a message to a Telegram chat"""
        response = self.session.post(
            f"{self.api_url}/sendMessage",
            json={
                "chat_id": chat_id,
                "text": text,
                "parse_mode": parse_mode
            },
            timeout=10
        )
        response.raise_for_status()
        return response.json()
    
    def set_webhook(self, webhook_url: str) -> Dict[str, Any]:
        """Set webhook URL for receiving updates"""
        response = self.session.post(
            f"{self.api_url}/setWebhook",
            json={"url": webhook_url},
            timeout=10
        )
        response.raise_for_status()
        return response.json()

