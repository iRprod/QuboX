#!/usr/bin/env python3
"""
Telegram Bot для Marketplace Bot Mini App

Команды:
- /start - приветствие
- /list - список отслеживаний
- /test_alert - тестовое уведомление
"""

import asyncio
import logging
import os
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import Message
from dotenv import load_dotenv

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
dp = Dispatcher()


@dp.message(Command('start'))
async def cmd_start(message: Message):
    """Обработчик команды /start"""
    welcome_text = """
👋 Привет! Я бот для Marketplace Bot Mini App.

📋 Доступные команды:
/list - показать список отслеживаний
/test_alert - отправить тестовое уведомление

Открой Mini App для поиска товаров и отслеживания цен!
    """
    await message.answer(welcome_text.strip())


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
    logger.info('Запуск бота...')
    
    # Получение обновлений через polling
    await dp.start_polling(bot)


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info('Бот остановлен')
    except Exception as e:
        logger.error(f'Ошибка при запуске бота: {e}', exc_info=True)

