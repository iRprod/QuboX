"""
GET /deeplinks - Generate deeplinks for marketplaces
"""
from fastapi import APIRouter, Query
from models import DeeplinksResponse, DeeplinkResult, Variant
from deeplinks import build_deeplinks_with_partner
from config import settings


router = APIRouter(prefix="/deeplinks", tags=["deeplinks"])


@router.get("", response_model=DeeplinksResponse)
async def get_deeplinks(
    query: str = Query(..., min_length=1, max_length=200, description="Search query"),
    variant: Variant = Query(..., description="Variant: cheap, fast, or trusted"),
    regionId: str = Query("", description="Region ID (optional)"),
):
    """
    Генерация deeplink-ссылок для всех маркетплейсов с партнёрскими subid
    """
    # Получаем партнёрские subid из настроек
    partner_subids_json = settings.PARTNER_SUBIDS
    
    # Генерируем deeplinks
    deeplinks_data = build_deeplinks_with_partner(
        query=query,
        variant=variant,
        region_id=regionId,
        partner_subids_json=partner_subids_json
    )
    
    # Конвертируем в Pydantic модели
    deeplinks = [DeeplinkResult(**item) for item in deeplinks_data]
    
    return DeeplinksResponse(deeplinks=deeplinks)

