"""
Работа с базой данных PostgreSQL
"""
import os
import asyncpg
import logging
from typing import Optional, Dict
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# Получаем DATABASE_URL из переменных окружения
DATABASE_URL = os.getenv('DATABASE_URL', '').replace('postgresql+asyncpg://', 'postgresql://')


async def get_db_pool():
    """Создаёт пул подключений к базе данных"""
    try:
        pool = await asyncpg.create_pool(DATABASE_URL, min_size=1, max_size=10)
        logger.info("Database pool created successfully")
        return pool
    except Exception as e:
        logger.error(f"Failed to create database pool: {e}")
        raise


async def get_user(pool: asyncpg.Pool, user_id: int) -> Optional[Dict]:
    """
    Получить данные пользователя из БД
    
    Args:
        pool: Пул подключений к БД
        user_id: Telegram ID пользователя
    
    Returns:
        Словарь с данными пользователя или None
    """
    try:
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                'SELECT * FROM users WHERE user_id = $1',
                user_id
            )
            return dict(row) if row else None
    except Exception as e:
        logger.error(f"Error getting user {user_id}: {e}")
        return None


async def save_user(
    pool: asyncpg.Pool,
    user_id: int,
    username: Optional[str],
    first_name: Optional[str],
    last_name: Optional[str],
    region_id: str,
    city_name: str,
    latitude: float,
    longitude: float,
    language_code: Optional[str] = 'ru'
) -> bool:
    """
    Сохранить или обновить данные пользователя в БД
    
    Args:
        pool: Пул подключений к БД
        user_id: Telegram ID пользователя
        username: Username пользователя (без @)
        first_name: Имя пользователя
        last_name: Фамилия пользователя
        region_id: ID региона (moscow, spb и т.д.)
        city_name: Название города
        latitude: Широта
        longitude: Долгота
        language_code: Код языка
    
    Returns:
        True если успешно, False в случае ошибки
    """
    try:
        async with pool.acquire() as conn:
            await conn.execute('''
                INSERT INTO users (
                    user_id, username, first_name, last_name,
                    region_id, city_name, latitude, longitude, language_code
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                ON CONFLICT (user_id) DO UPDATE SET
                    username = EXCLUDED.username,
                    first_name = EXCLUDED.first_name,
                    last_name = EXCLUDED.last_name,
                    region_id = EXCLUDED.region_id,
                    city_name = EXCLUDED.city_name,
                    latitude = EXCLUDED.latitude,
                    longitude = EXCLUDED.longitude,
                    language_code = EXCLUDED.language_code,
                    updated_at = CURRENT_TIMESTAMP
            ''', user_id, username, first_name, last_name, region_id, city_name, latitude, longitude, language_code)
            
            logger.info(f"User {user_id} saved/updated successfully")
            return True
    except Exception as e:
        logger.error(f"Error saving user {user_id}: {e}")
        return False


async def update_user_region(
    pool: asyncpg.Pool,
    user_id: int,
    region_id: str,
    city_name: str,
    latitude: float,
    longitude: float
) -> bool:
    """
    Обновить регион пользователя
    
    Args:
        pool: Пул подключений к БД
        user_id: Telegram ID пользователя
        region_id: ID региона
        city_name: Название города
        latitude: Широта
        longitude: Долгота
    
    Returns:
        True если успешно, False в случае ошибки
    """
    try:
        async with pool.acquire() as conn:
            result = await conn.execute('''
                UPDATE users
                SET region_id = $2,
                    city_name = $3,
                    latitude = $4,
                    longitude = $5,
                    updated_at = CURRENT_TIMESTAMP
                WHERE user_id = $1
            ''', user_id, region_id, city_name, latitude, longitude)
            
            logger.info(f"User {user_id} region updated to {region_id}")
            return True
    except Exception as e:
        logger.error(f"Error updating user {user_id} region: {e}")
        return False

