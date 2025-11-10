"""
Конфигурация регионов с координатами для определения ближайшего города
"""
import math
from typing import Dict, Tuple, Optional


# Координаты центров городов (широта, долгота)
REGIONS: Dict[str, Dict] = {
    "moscow": {
        "name": "Москва",
        "lat": 55.7558,
        "lon": 37.6173,
        "emoji": "🏛️"
    },
    "spb": {
        "name": "Санкт-Петербург",
        "lat": 59.9343,
        "lon": 30.3351,
        "emoji": "🌉"
    },
    "kazan": {
        "name": "Казань",
        "lat": 55.7887,
        "lon": 49.1221,
        "emoji": "🕌"
    },
    "ekb": {
        "name": "Екатеринбург",
        "lat": 56.8389,
        "lon": 60.6057,
        "emoji": "🏔️"
    },
    "nsk": {
        "name": "Новосибирск",
        "lat": 55.0084,
        "lon": 82.9357,
        "emoji": "🌆"
    },
    "samara": {
        "name": "Самара",
        "lat": 53.1959,
        "lon": 50.1002,
        "emoji": "🏞️"
    },
    "krasnodar": {
        "name": "Краснодар",
        "lat": 45.0328,
        "lon": 38.9769,
        "emoji": "🌻"
    },
    "sochi": {
        "name": "Сочи",
        "lat": 43.6028,
        "lon": 39.7342,
        "emoji": "🏖️"
    },
}


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Вычисляет расстояние между двумя точками на Земле по формуле гаверсинусов
    
    Args:
        lat1, lon1: Координаты первой точки (градусы)
        lat2, lon2: Координаты второй точки (градусы)
    
    Returns:
        Расстояние в километрах
    """
    R = 6371  # Радиус Земли в км
    
    # Конвертируем градусы в радианы
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    
    # Разница координат
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    
    # Формула гаверсинусов
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    return R * c


def find_nearest_region(user_lat: float, user_lon: float) -> Dict:
    """
    Находит ближайший регион из списка к координатам пользователя
    
    Args:
        user_lat: Широта пользователя
        user_lon: Долгота пользователя
    
    Returns:
        Словарь с данными ближайшего региона и расстоянием до него
    """
    min_distance = float('inf')
    nearest = None
    
    for region_id, region_data in REGIONS.items():
        distance = haversine_distance(
            user_lat, user_lon,
            region_data['lat'], region_data['lon']
        )
        
        if distance < min_distance:
            min_distance = distance
            nearest = {
                "id": region_id,
                "name": region_data['name'],
                "emoji": region_data['emoji'],
                "distance_km": round(distance, 1)
            }
    
    return nearest


def get_region_by_id(region_id: str) -> Optional[Dict]:
    """
    Получить данные региона по ID
    
    Args:
        region_id: ID региона (например, 'moscow')
    
    Returns:
        Словарь с данными региона или None
    """
    region = REGIONS.get(region_id)
    if region:
        return {
            "id": region_id,
            "name": region['name'],
            "emoji": region['emoji']
        }
    return None


def get_all_regions() -> list:
    """
    Получить список всех доступных регионов
    
    Returns:
        Список словарей с данными всех регионов
    """
    return [
        {
            "id": region_id,
            "name": data['name'],
            "emoji": data['emoji']
        }
        for region_id, data in REGIONS.items()
    ]

