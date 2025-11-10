"""
FastAPI Backend для Marketplace Bot (Telegram Mini App)
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from config import settings
from database import init_db, close_db
from routes import auth_route, deeplinks_route, watchlist_route


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifecycle события приложения (startup/shutdown)
    """
    # Startup: инициализация БД
    print("🚀 Starting FastAPI application...")
    print(f"📌 Environment: {settings.ENVIRONMENT}")
    await init_db()
    print("✅ Database initialized")
    
    yield
    
    # Shutdown: закрытие соединений
    print("🛑 Shutting down FastAPI application...")
    await close_db()
    print("✅ Database connections closed")


# FastAPI приложение
app = FastAPI(
    title="Marketplace Bot API",
    description="Backend API для Telegram Mini App",
    version="1.0.0",
    lifespan=lifespan,
)


# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Подключаем роуты
app.include_router(auth_route.router)
app.include_router(deeplinks_route.router)
app.include_router(watchlist_route.router)

# Подключаем роут для пользователей
from routes import user_route
app.include_router(user_route.router)


# Health check endpoint
@app.get("/", tags=["health"])
async def root():
    """Health check"""
    return {
        "status": "ok",
        "service": "Marketplace Bot API",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
    }


@app.get("/health", tags=["health"])
async def health_check():
    """Detailed health check"""
    return {
        "status": "ok",
        "database": "connected",
        "telegram_bot_configured": bool(settings.TELEGRAM_BOT_TOKEN),
    }


# Для запуска через uvicorn
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )

