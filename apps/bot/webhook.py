#!/usr/bin/env python3
"""
Telegram Bot для Marketplace Bot Mini App (Webhook режим для production)

Webhook режим более эффективен для production, так как:
- Не требует постоянного подключения
- Мгновенная доставка обновлений
- Меньше нагрузки на сервер

Запуск:
    python webhook.py

Для локальной разработки используйте ngrok для туннелирования:
    ngrok http 8080
    # Затем установите WEBHOOK_URL в .env
"""

import asyncio
import logging
import os
import json
from aiohttp import web
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import Message, Update
from aiogram.webhook.aiohttp_server import SimpleRequestHandler, setup_application
from dotenv import load_dotenv

# Загрузка переменных окружения
load_dotenv()

# Настройка логирования
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('bot.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Конфигурация
BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
WEBHOOK_URL = os.getenv('WEBHOOK_URL')  # Например: https://your-domain.com/webhook
WEBHOOK_PATH = os.getenv('WEBHOOK_PATH', '/webhook')
WEBHOOK_SECRET = os.getenv('WEBHOOK_SECRET', 'my-secret-token')
WEB_SERVER_HOST = os.getenv('WEB_SERVER_HOST', '0.0.0.0')
WEB_SERVER_PORT = int(os.getenv('WEB_SERVER_PORT', 8080))
API_URL = os.getenv('API_URL', 'http://localhost:8787')

if not BOT_TOKEN:
    raise ValueError('TELEGRAM_BOT_TOKEN не установлен в переменных окружения')

if not WEBHOOK_URL:
    raise ValueError('WEBHOOK_URL не установлен в переменных окружения')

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
    user_id = message.from_user.id
    
    # TODO: Получить список отслеживаний из API
    # import aiohttp
    # async with aiohttp.ClientSession() as session:
    #     async with session.get(f'{API_URL}/watchlist', headers={'X-User-ID': str(user_id)}) as resp:
    #         data = await resp.json()
    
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
        "Цена на товар 'iPhone 15 Pro' снизилась на 15%!\n"
        "Было: 99,990₽\nСтало: 84,990₽\n\n"
        "Открыть в Mini App >"
    )


async def on_startup(bot: Bot) -> None:
    """Действия при запуске бота"""
    # Устанавливаем webhook
    webhook_url = f"{WEBHOOK_URL}{WEBHOOK_PATH}"
    await bot.set_webhook(
        url=webhook_url,
        drop_pending_updates=True,
        secret_token=WEBHOOK_SECRET
    )
    logger.info(f'Webhook установлен: {webhook_url}')


async def on_shutdown(bot: Bot) -> None:
    """Действия при остановке бота"""
    # Удаляем webhook
    await bot.delete_webhook()
    logger.info('Webhook удалён')


async def health_check(request: web.Request) -> web.Response:
    """Health check endpoint"""
    return web.json_response({
        'status': 'ok',
        'bot': 'marketplace-bot',
        'mode': 'webhook'
    })


def main() -> None:
    """Основная функция запуска бота"""
    dp.startup.register(on_startup)
    dp.shutdown.register(on_shutdown)
    
    # Создаём веб-приложение
    app = web.Application()
    
    # Настраиваем webhook handler
    webhook_requests_handler = SimpleRequestHandler(
        dispatcher=dp,
        bot=bot,
        secret_token=WEBHOOK_SECRET,
    )
    webhook_requests_handler.register(app, path=WEBHOOK_PATH)
    
    # Добавляем health check endpoint
    app.router.add_get('/health', health_check)
    
    # Настраиваем приложение
    setup_application(app, dp, bot=bot)
    
    # Запускаем веб-сервер
    logger.info(f'Запуск webhook сервера на {WEB_SERVER_HOST}:{WEB_SERVER_PORT}')
    web.run_app(
        app,
        host=WEB_SERVER_HOST,
        port=WEB_SERVER_PORT,
    )


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        logger.info('Бот остановлен')
    except Exception as e:
        logger.error(f'Ошибка при запуске бота: {e}', exc_info=True)

