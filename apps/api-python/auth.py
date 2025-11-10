"""
Telegram initData валидация и аутентификация
Следует официальной документации:
https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
"""
import hmac
import hashlib
import json
import time
from urllib.parse import parse_qs, unquote
from typing import Dict, Optional, Tuple
from config import settings


def validate_init_data(init_data: str, bot_token: Optional[str] = None) -> Tuple[bool, Optional[str]]:
    """
    Валидация подписи initData через HMAC-SHA256
    
    Returns:
        (valid: bool, error_message: Optional[str])
    """
    if not bot_token:
        # В dev режиме без токена - пропускаем валидацию
        print("⚠️ TELEGRAM_BOT_TOKEN not set, skipping validation (dev mode)")
        return (True, None)
    
    try:
        # Парсим initData как URL query string
        params = parse_qs(init_data, keep_blank_values=True)
        
        # Получаем hash
        hash_param = params.get('hash', [None])[0]
        if not hash_param:
            return (False, "Missing hash parameter")
        
        # Получаем auth_date и проверяем TTL
        auth_date_param = params.get('auth_date', [None])[0]
        if not auth_date_param:
            return (False, "Missing auth_date parameter")
        
        try:
            auth_timestamp = int(auth_date_param)
            now = int(time.time())
            max_age = 3600  # 1 hour
            
            if now - auth_timestamp > max_age:
                return (False, "initData expired (older than 1 hour)")
        except ValueError:
            return (False, "Invalid auth_date format")
        
        # Удаляем hash из параметров
        params_copy = {k: v for k, v in params.items() if k != 'hash'}
        
        # Создаем data_check_string: сортируем по ключу и объединяем
        data_check_pairs = []
        for key in sorted(params_copy.keys()):
            # Берем первое значение из списка (parse_qs возвращает списки)
            value = params_copy[key][0] if params_copy[key] else ""
            data_check_pairs.append(f"{key}={value}")
        
        data_check_string = "\n".join(data_check_pairs)
        
        # Шаг 1: Вычисляем secret_key = HMAC-SHA256("WebAppData", BOT_TOKEN)
        secret_key = hmac.new(
            key=bot_token.encode('utf-8'),
            msg="WebAppData".encode('utf-8'),
            digestmod=hashlib.sha256
        ).digest()
        
        # Шаг 2: Вычисляем hash = HMAC-SHA256(data_check_string, secret_key)
        calculated_hash = hmac.new(
            key=secret_key,
            msg=data_check_string.encode('utf-8'),
            digestmod=hashlib.sha256
        ).hexdigest()
        
        # Шаг 3: Сравниваем с hash из initData
        if calculated_hash != hash_param:
            return (False, "Invalid signature")
        
        return (True, None)
        
    except Exception as e:
        print(f"Validation error: {e}")
        return (False, f"Validation failed: {str(e)}")


def parse_init_data(init_data: str) -> Optional[Dict]:
    """
    Парсинг initData для извлечения user данных
    
    Returns:
        User dict или None если не найден
    """
    try:
        params = parse_qs(init_data, keep_blank_values=True)
        user_str = params.get('user', [None])[0]
        
        if not user_str:
            return None
        
        # Декодируем и парсим JSON
        user_data = json.loads(unquote(user_str))
        return user_data
        
    except Exception as e:
        print(f"Parse error: {e}")
        return None


def generate_simple_token(user_id: int) -> str:
    """
    Генерация простого токена для разработки
    В продакшене использовать JWT (PyJWT)
    """
    import base64
    import secrets
    
    timestamp = int(time.time())
    random_part = secrets.token_urlsafe(16)
    token_data = f"{user_id}:{timestamp}:{random_part}"
    
    # Base64 encode и убираем специальные символы
    token = base64.b64encode(token_data.encode()).decode()
    token = token.replace('+', '').replace('/', '').replace('=', '')
    
    return token

