"""
Pydantic модели для валидации запросов/ответов
"""
from pydantic import BaseModel, Field
from typing import List, Literal
from datetime import datetime


# Типы
Variant = Literal["cheap", "fast", "trusted"]
Marketplace = Literal["wildberries", "ozon", "yandex", "sber", "kazanexpress", "lamoda"]


# Auth
class TelegramAuthRequest(BaseModel):
    """Запрос на аутентификацию через Telegram initData"""
    initData: str = Field(..., description="Строка initData от Telegram Web App")


class TelegramAuthResponse(BaseModel):
    """Ответ с токеном аутентификации"""
    token: str
    user_id: int
    username: str | None = None


# Deeplinks
class DeeplinkResult(BaseModel):
    """Результат генерации deeplink"""
    market: Marketplace
    name: str
    url: str


class DeeplinksResponse(BaseModel):
    """Ответ со списком deeplinks"""
    deeplinks: List[DeeplinkResult]


# Watchlist
class WatchlistItemCreate(BaseModel):
    """Создание нового элемента watchlist"""
    query: str = Field(..., min_length=1, max_length=200)
    variant: Variant
    markets: List[Marketplace]
    thresholdPct: float = Field(default=10.0, ge=0, le=100)
    regionId: str
    updatedAt: str  # ISO datetime string


class WatchlistItem(BaseModel):
    """Элемент watchlist"""
    id: int
    userId: int
    query: str
    variant: Variant
    markets: List[Marketplace]  # JSON в БД, List в API
    thresholdPct: float
    regionId: str
    createdAt: datetime
    updatedAt: datetime
    
    class Config:
        from_attributes = True


class WatchlistResponse(BaseModel):
    """Ответ со списком watchlist"""
    items: List[WatchlistItem]

