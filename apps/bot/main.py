#!/usr/bin/env python3
"""
Telegram Bot для Marketplace Bot Mini App

Команды:
- /start - приветствие и регистрация
- /change_region - изменить регион
- /list - список отслеживаний
- /test_alert - тестовое уведомление
"""

import asyncio
import logging
import os
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, StateFilter
from aiogram.types import Message, ReplyKeyboardMarkup, KeyboardButton, ReplyKeyboardRemove
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.fsm.storage.memory import MemoryStorage
from dotenv import load_dotenv

# Импорты локальных модулей
from regions import find_nearest_region, get_region_by_id, get_all_regions
from geocoding import get_city_name
from database import get_db_pool, get_user, save_user, update_user_region

# Загрузка переменных окружения
load_dotenv()

# Настройка логирования
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Инициализация бота
BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
if not BOT_TOKEN:
    raise ValueError('TELEGRAM_BOT_TOKEN не установлен в переменных окружения')

bot = Bot(token=BOT_TOKEN)
storage = MemoryStorage()
dp = Dispatcher(storage=storage)

# Глобальная переменная для пула БД
db_pool = None


# FSM States для регистрации пользователя
class RegistrationStates(StatesGroup):
    waiting_for_location = State()


@dp.message(Command('start'))
async def cmd_start(message: Message, state: FSMContext):
    """Обработчик команды /start - регистрация или приветствие"""
    user_id = message.from_user.id
    
    # Проверяем, зарегистрирован ли пользователь
    user = await get_user(db_pool, user_id)
    
    if not user or not user.get('region_id'):
        # Новый пользователь - запрашиваем геолокацию
        keyboard = ReplyKeyboardMarkup(
            keyboard=[
                [KeyboardButton(text="📍 Отправить моё местоположение", request_location=True)]
            ],
            resize_keyboard=True,
            one_time_keyboard=True
        )
        
        welcome_text = (
            f"👋 Привет, {message.from_user.first_name}!\n\n"
            "Я помогу найти лучшие цены на маркетплейсах!\n\n"
            "🌍 Для точного поиска мне нужно знать ваш регион.\n"
            "Это поможет показывать актуальные цены и сроки доставки.\n\n"
            "📍 Нажмите кнопку ниже, чтобы поделиться местоположением:"
        )
        
        await message.answer(welcome_text, reply_markup=keyboard)
        await state.set_state(RegistrationStates.waiting_for_location)
    else:
        # Пользователь уже зарегистрирован
        region = get_region_by_id(user['region_id'])
        region_emoji = region['emoji'] if region else '📍'
        region_name = region['name'] if region else user.get('city_name', 'Ваш регион')
        
        welcome_text = (
            f"👋 С возвращением, {message.from_user.first_name}!\n\n"
            f"{region_emoji} Ваш регион: **{region_name}**\n"
            f"🏙️ Город: {user.get('city_name', 'не указан')}\n\n"
            "📋 Доступные команды:\n"
            "/change_region - изменить регион\n"
            "/list - список отслеживаний\n\n"
            "🛍️ Открывайте Mini App для поиска товаров!"
        )
        
        await message.answer(welcome_text, parse_mode='Markdown', reply_markup=ReplyKeyboardRemove())


@dp.message(Command('change_region'))
async def cmd_change_region(message: Message, state: FSMContext):
    """Обработчик команды /change_region - изменить регион"""
    keyboard = ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="📍 Отправить моё местоположение", request_location=True)]
        ],
        resize_keyboard=True,
        one_time_keyboard=True
    )
    
    await message.answer(
        "🌍 Хотите изменить регион?\n\n"
        "📍 Отправьте новое местоположение:",
        reply_markup=keyboard
    )
    await state.set_state(RegistrationStates.waiting_for_location)


@dp.message(RegistrationStates.waiting_for_location, F.location)
async def handle_location(message: Message, state: FSMContext):
    """Обработчик получения геолокации"""
    from handlers import process_location
    await process_location(message, state, db_pool)


@dp.message(RegistrationStates.waiting_for_location)
async def handle_invalid_location(message: Message):
    """Обработчик неправильного формата при ожидании геолокации"""
    await message.answer(
        "❌ Пожалуйста, нажмите кнопку 📍 \"Отправить моё местоположение\" ниже.\n\n"
        "Или отмените командой /start"
    )


@dp.message(Command('list'))
async def cmd_list(message: Message):
    """Обработчик команды /list - показать список отслеживаний"""
    # TODO: Получить список отслеживаний из API
    user_id = message.from_user.id
    
    # Заглушка
    await message.answer(
        f"📋 Список отслеживаний для пользователя {user_id}\n\n"
        "В разработке: интеграция с API для получения реальных данных."
    )


@dp.message(Command('test_alert'))
async def cmd_test_alert(message: Message):
    """Обработчик команды /test_alert - тестовое уведомление"""
    await message.answer(
        "🔔 Тестовое уведомление!\n\n"
        "Это тестовое сообщение для проверки работы алертов."
    )


async def main():
    """Основная функция запуска бота"""
    global db_pool
    
    logger.info('Запуск бота...')
    
    # Инициализируем пул подключений к БД
    try:
        db_pool = await get_db_pool()
        logger.info('✅ Database pool initialized')
    except Exception as e:
        logger.error(f'❌ Failed to initialize database: {e}')
        return
    
    try:
        # Получение обновлений через polling
        await dp.start_polling(bot)
    finally:
        # Закрываем пул при завершении
        if db_pool:
            await db_pool.close()
            logger.info('Database pool closed')


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info('Бот остановлен')
    except Exception as e:
        logger.error(f'Ошибка при запуске бота: {e}', exc_info=True)

