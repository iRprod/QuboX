"""
GET /user/region - Получить регион пользователя
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db, WatchlistItemDB


router = APIRouter(prefix="/user", tags=["user"])


# Конфигурация регионов (синхронизировано с apps/bot/regions.py)
REGIONS_CONFIG = {
    "moscow": {"name": "Москва", "emoji": "🏛️"},
    "spb": {"name": "Санкт-Петербург", "emoji": "🌉"},
    "kazan": {"name": "Казань", "emoji": "🕌"},
    "ekb": {"name": "Екатеринбург", "emoji": "🏔️"},
    "nsk": {"name": "Новосибирск", "emoji": "🌆"},
    "samara": {"name": "Самара", "emoji": "🏞️"},
    "krasnodar": {"name": "Краснодар", "emoji": "🌻"},
    "sochi": {"name": "Сочи", "emoji": "🏖️"},
}


@router.get("/region")
async def get_user_region(
    userId: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Получить регион пользователя по его Telegram ID
    
    Args:
        userId: Telegram user ID
        db: Database session
    
    Returns:
        JSON с данными региона пользователя
    """
    try:
        # Запрос к БД
        result = await db.execute(
            select(
                WatchlistItemDB.__table__.c.get('user_id'),  # Временно используем watchlist таблицу
            ).where(WatchlistItemDB.userId == userId).limit(1)
        )
        
        # На самом деле нужно запросить из таблицы users
        # Пока сделаем через raw SQL
        from sqlalchemy import text
        
        result = await db.execute(
            text("SELECT region_id, city_name FROM users WHERE user_id = :user_id"),
            {"user_id": userId}
        )
        row = result.first()
        
        if not row:
            # Пользователь не найден - возвращаем дефолтный регион (Москва)
            return {
                "region_id": "moscow",
                "region_name": "Москва",
                "region_emoji": "🏛️",
                "city_name": "Москва",
                "is_default": True
            }
        
        region_id = row[0]
        city_name = row[1]
        
        # Получаем данные региона
        region_data = REGIONS_CONFIG.get(region_id, REGIONS_CONFIG["moscow"])
        
        return {
            "region_id": region_id,
            "region_name": region_data["name"],
            "region_emoji": region_data["emoji"],
            "city_name": city_name,
            "is_default": False
        }
        
    except Exception as e:
        print(f"Error getting user region: {e}")
        # В случае ошибки возвращаем дефолтный регион
        return {
            "region_id": "moscow",
            "region_name": "Москва",
            "region_emoji": "🏛️",
            "city_name": "Москва",
            "is_default": True,
            "error": str(e)
        }

