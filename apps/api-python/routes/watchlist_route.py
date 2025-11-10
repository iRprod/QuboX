"""
Watchlist CRUD operations with PostgreSQL
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete as sql_delete
from models import WatchlistItem, WatchlistItemCreate, WatchlistResponse
from database import get_db, WatchlistItemDB
import json
from datetime import datetime


router = APIRouter(prefix="/watchlist", tags=["watchlist"])


@router.get("", response_model=WatchlistResponse)
async def get_watchlist(
    userId: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Получить все элементы watchlist для пользователя
    """
    result = await db.execute(
        select(WatchlistItemDB).where(WatchlistItemDB.userId == userId)
    )
    items_db = result.scalars().all()
    
    # Конвертируем в Pydantic модели и парсим JSON
    items = []
    for item_db in items_db:
        item_dict = {
            "id": item_db.id,
            "userId": item_db.userId,
            "query": item_db.query,
            "variant": item_db.variant,
            "markets": json.loads(item_db.markets),  # JSON string -> List
            "thresholdPct": item_db.thresholdPct,
            "regionId": item_db.regionId,
            "createdAt": item_db.createdAt,
            "updatedAt": item_db.updatedAt,
        }
        items.append(WatchlistItem(**item_dict))
    
    return WatchlistResponse(items=items)


@router.post("", response_model=WatchlistItem)
async def create_watchlist_item(
    userId: int,
    item: WatchlistItemCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Добавить новый элемент в watchlist
    """
    # Конвертируем markets в JSON string
    markets_json = json.dumps(item.markets)
    
    # Парсим updatedAt из ISO string
    try:
        updated_at = datetime.fromisoformat(item.updatedAt.replace('Z', '+00:00'))
    except ValueError:
        updated_at = datetime.utcnow()
    
    # Создаем ORM объект
    item_db = WatchlistItemDB(
        userId=userId,
        query=item.query,
        variant=item.variant,
        markets=markets_json,
        thresholdPct=item.thresholdPct,
        regionId=item.regionId,
        updatedAt=updated_at,
    )
    
    db.add(item_db)
    await db.commit()
    await db.refresh(item_db)
    
    # Конвертируем обратно в Pydantic
    result = WatchlistItem(
        id=item_db.id,
        userId=item_db.userId,
        query=item_db.query,
        variant=item_db.variant,
        markets=json.loads(item_db.markets),
        thresholdPct=item_db.thresholdPct,
        regionId=item_db.regionId,
        createdAt=item_db.createdAt,
        updatedAt=item_db.updatedAt,
    )
    
    return result


@router.delete("/{item_id}")
async def delete_watchlist_item(
    item_id: int,
    userId: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Удалить элемент из watchlist
    """
    result = await db.execute(
        sql_delete(WatchlistItemDB)
        .where(WatchlistItemDB.id == item_id)
        .where(WatchlistItemDB.userId == userId)
    )
    
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    
    await db.commit()
    
    return {"success": True, "id": item_id}

