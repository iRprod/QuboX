"""
Конфигурация приложения через переменные окружения
"""
from pydantic_settings import BaseSettings
from typing import List
import json


class Settings(BaseSettings):
    """Настройки приложения из .env"""
    
    # Основные
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/marketplace_bot"
    
    # Telegram
    TELEGRAM_BOT_TOKEN: str
    
    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173,https://t.me,https://web.telegram.org"
    
    # Partner subids (JSON string)
    PARTNER_SUBIDS: str = '{}'
    
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    class Config:
        env_file = ".env"
        case_sensitive = True
    
    def get_allowed_origins(self) -> List[str]:
        """Парсинг ALLOWED_ORIGINS в список"""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
    
    def get_partner_subids(self) -> dict:
        """Парсинг PARTNER_SUBIDS из JSON"""
        try:
            return json.loads(self.PARTNER_SUBIDS)
        except json.JSONDecodeError:
            return {}


# Глобальный экземпляр настроек
settings = Settings()

