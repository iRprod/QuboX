"""
Дополнительные обработчики для бота
"""
import logging
from aiogram import F
from aiogram.types import Message, ReplyKeyboardRemove
from aiogram.fsm.context import FSMContext

from regions import find_nearest_region, get_region_by_id
from geocoding import get_city_name
from database import save_user, update_user_region

logger = logging.getLogger(__name__)


async def process_location(message: Message, state: FSMContext, db_pool):
    """
    Обработка геолокации от пользователя
    
    Args:
        message: Сообщение с геолокацией
        state: FSM контекст
        db_pool: Пул подключений к БД
    """
    if not message.location:
        await message.answer(
            "❌ Пожалуйста, отправьте геолокацию, нажав кнопку выше.\n"
            "Это необходимо для корректной работы приложения."
        )
        return
    
    # Показываем, что обрабатываем
    processing_msg = await message.answer("⏳ Определяю ваш регион...")
    
    latitude = message.location.latitude
    longitude = message.location.longitude
    
    try:
        # Определяем ближайший регион
        nearest_region = find_nearest_region(latitude, longitude)
        
        # Получаем название города через геокодинг
        city_name = await get_city_name(latitude, longitude)
        
        # Сохраняем пользователя в БД
        success = await save_user(
            pool=db_pool,
            user_id=message.from_user.id,
            username=message.from_user.username,
            first_name=message.from_user.first_name,
            last_name=message.from_user.last_name,
            region_id=nearest_region['id'],
            city_name=city_name,
            latitude=latitude,
            longitude=longitude,
            language_code=message.from_user.language_code
        )
        
        # Удаляем сообщение "Определяю регион..."
        await processing_msg.delete()
        
        if success:
            # Формируем сообщение об успехе
            region_emoji = nearest_region['emoji']
            region_name = nearest_region['name']
            distance = nearest_region['distance_km']
            
            success_text = (
                f"✅ Отлично!\n\n"
                f"{region_emoji} **Ваш регион:** {region_name}\n"
                f"🏙️ **Город:** {city_name}\n"
            )
            
            if distance > 50:
                success_text += f"\n💡 Ближайший крупный город для доставки: {region_name} (~{distance} км)\n"
            
            success_text += (
                "\n🛍️ Теперь вы можете искать товары с учётом вашего региона!\n\n"
                "📋 Доступные команды:\n"
                "/change_region - изменить регион\n"
                "/list - список отслеживаний"
            )
            
            await message.answer(
                success_text,
                parse_mode='Markdown',
                reply_markup=ReplyKeyboardRemove()
            )
            
            logger.info(
                f"User {message.from_user.id} registered: "
                f"{city_name} ({region_name}, {distance} km)"
            )
        else:
            await message.answer(
                "❌ Произошла ошибка при сохранении данных.\n"
                "Попробуйте ещё раз командой /start",
                reply_markup=ReplyKeyboardRemove()
            )
        
        # Очищаем состояние
        await state.clear()
        
    except Exception as e:
        logger.error(f"Error processing location: {e}", exc_info=True)
        await processing_msg.delete()
        await message.answer(
            "❌ Произошла ошибка при определении региона.\n"
            "Попробуйте ещё раз командой /start",
            reply_markup=ReplyKeyboardRemove()
        )
        await state.clear()

