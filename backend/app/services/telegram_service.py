"""
Telegram Bot Service
Handles sending messages and managing bot interactions
"""
import httpx
from typing import Optional, Dict, Any
from uuid import UUID

class TelegramService:
    """Service for interacting with Telegram Bot API"""
    
    BASE_URL = "https://api.telegram.org/bot"
    
    def __init__(self, bot_token: str):
        if not bot_token:
            raise ValueError("Bot token is required")
        self.bot_token = bot_token
        self.api_url = f"{self.BASE_URL}{bot_token}"
    
    def _get_client(self) -> httpx.AsyncClient:
        """Create an httpx client with proper configuration"""
        return httpx.AsyncClient(
            timeout=httpx.Timeout(30.0, connect=10.0),
            verify=True,  # Verify SSL certificates (httpx uses certifi by default)
            follow_redirects=True,
            limits=httpx.Limits(max_keepalive_connections=5, max_connections=10)
        )
    
    async def send_message(
        self,
        chat_id: int,
        text: str,
        parse_mode: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send a message to a Telegram chat"""
        async with self._get_client() as client:
            response = await client.post(
                f"{self.api_url}/sendMessage",
                json={
                    "chat_id": chat_id,
                    "text": text,
                    "parse_mode": parse_mode
                }
            )
            response.raise_for_status()
            return response.json()
    
    async def get_me(self) -> Dict[str, Any]:
        """Get bot information"""
        async with self._get_client() as client:
            try:
                response = await client.get(f"{self.api_url}/getMe")
                response.raise_for_status()
                return response.json()
            except httpx.ConnectError as e:
                raise ConnectionError(f"Failed to connect to Telegram API. Please check your internet connection. Error: {str(e)}")
            except httpx.TimeoutException as e:
                raise TimeoutError(f"Request to Telegram API timed out. Error: {str(e)}")
            except httpx.HTTPStatusError as e:
                # Telegram API returns error details in the response
                try:
                    error_data = e.response.json()
                    error_description = error_data.get("description", str(e))
                    raise ValueError(f"Telegram API error: {error_description}")
                except:
                    raise ValueError(f"Telegram API error: HTTP {e.response.status_code}")
    
    async def set_webhook(self, webhook_url: str) -> Dict[str, Any]:
        """Set webhook URL for receiving updates"""
        async with self._get_client() as client:
            response = await client.post(
                f"{self.api_url}/setWebhook",
                json={"url": webhook_url}
            )
            response.raise_for_status()
            return response.json()
    
    async def delete_webhook(self) -> Dict[str, Any]:
        """Delete webhook"""
        async with self._get_client() as client:
            response = await client.post(f"{self.api_url}/deleteWebhook")
            response.raise_for_status()
            return response.json()

