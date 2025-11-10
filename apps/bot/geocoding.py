"""
Геокодинг - определение названия города по координатам
"""
import aiohttp
import logging
from typing import Optional

logger = logging.getLogger(__name__)


async def get_city_name_nominatim(lat: float, lon: float) -> Optional[str]:
    """
    Определяет название города по координатам через Nominatim (OpenStreetMap)
    
    Args:
        lat: Широта
        lon: Долгота
    
    Returns:
        Название города или None в случае ошибки
    """
    url = "https://nominatim.openstreetmap.org/reverse"
    params = {
        "lat": lat,
        "lon": lon,
        "format": "json",
        "accept-language": "ru",
        "addressdetails": 1
    }
    headers = {
        "User-Agent": "MarketplaceBot/1.0 (Telegram Mini App)"
    }
    
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, headers=headers, timeout=5) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    address = data.get("address", {})
                    
                    # Пробуем найти город в разных полях
                    city = (
                        address.get("city") or 
                        address.get("town") or 
                        address.get("village") or
                        address.get("municipality") or
                        address.get("county")
                    )
                    
                    if city:
                        logger.info(f"Geocoding success: {city} ({lat}, {lon})")
                        return city
                    
                    # Если не нашли город, возвращаем регион
                    region = address.get("state") or address.get("region")
                    if region:
                        logger.info(f"Geocoding: found region instead of city: {region}")
                        return region
                    
                    logger.warning(f"Geocoding: no city found in address data")
                    return None
                else:
                    logger.error(f"Geocoding error: HTTP {resp.status}")
                    return None
                    
    except aiohttp.ClientError as e:
        logger.error(f"Geocoding request failed: {e}")
        return None
    except Exception as e:
        logger.error(f"Geocoding unexpected error: {e}")
        return None


async def get_city_name(lat: float, lon: float) -> str:
    """
    Определяет название города (с fallback)
    
    Args:
        lat: Широта
        lon: Долгота
    
    Returns:
        Название города или "Ваш город" если не удалось определить
    """
    city = await get_city_name_nominatim(lat, lon)
    return city or "Ваш город"

