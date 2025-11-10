"""
POST /auth/telegram - Telegram authentication
"""
from fastapi import APIRouter, HTTPException
from models import TelegramAuthRequest, TelegramAuthResponse
from auth import validate_init_data, parse_init_data, generate_simple_token
from config import settings


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/telegram", response_model=TelegramAuthResponse)
async def authenticate_telegram(request: TelegramAuthRequest):
    """
    Валидация Telegram initData и генерация токена
    """
    init_data = request.initData
    
    if not init_data:
        raise HTTPException(status_code=400, detail="initData is required")
    
    # Валидация подписи
    valid, error = validate_init_data(init_data, settings.TELEGRAM_BOT_TOKEN)
    
    if not valid:
        raise HTTPException(status_code=401, detail=error or "Invalid initData signature")
    
    # Парсинг user данных
    user = parse_init_data(init_data)
    
    if not user or 'id' not in user:
        raise HTTPException(status_code=400, detail="Cannot parse user from initData")
    
    user_id = user['id']
    username = user.get('username')
    
    # Генерация токена
    token = generate_simple_token(user_id)
    
    return TelegramAuthResponse(
        token=token,
        user_id=user_id,
        username=username
    )

