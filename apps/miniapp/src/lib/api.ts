/**
 * API клиент для взаимодействия с backend (FastAPI)
 */

import WebApp from '@twa-dev/sdk';
import type { WatchlistItem } from '@/types/watchlist';

// Для локальной разработки: http://localhost:8000
// Для продакшена: /api (Nginx proxy)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Кэшируем userId после аутентификации
let cachedUserId: number | null = null;

/**
 * Получить токен аутентификации от сервера и userId
 */
export async function authenticate(): Promise<string | null> {
  try {
    const initData = WebApp.initData;
    if (!initData) {
      console.warn('No initData available');
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/auth/telegram`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ initData }),
    });

    if (!response.ok) {
      console.error('Auth failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    
    // Кэшируем userId
    if (data.user_id) {
      cachedUserId = data.user_id;
    }
    
    return data.token;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}

/**
 * Получить userId (кэшированный)
 */
export function getUserId(): number | null {
  return cachedUserId;
}

/**
 * Синхронизировать watchlist с сервером (GET)
 */
export async function syncWatchlistFromServer(token: string): Promise<WatchlistItem[]> {
  try {
    const userId = getUserId();
    if (!userId) {
      console.error('No userId available');
      return [];
    }

    const response = await fetch(`${API_BASE_URL}/watchlist?userId=${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to sync: ${response.statusText}`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('Sync error:', error);
    return [];
  }
}

/**
 * Добавить watchlist item на сервер (POST)
 */
export async function addWatchlistItemToServer(
  token: string,
  item: Omit<WatchlistItem, 'id' | 'createdAt'>
): Promise<WatchlistItem | null> {
  try {
    const userId = getUserId();
    if (!userId) {
      console.error('No userId available');
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/watchlist?userId=${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(item),
    });

    if (!response.ok) {
      throw new Error(`Failed to add: ${response.statusText}`);
    }

    const data = await response.json();
    // FastAPI возвращает объект напрямую, не в data.item
    return data;
  } catch (error) {
    console.error('Add error:', error);
    return null;
  }
}

/**
 * Удалить watchlist item с сервера (DELETE)
 */
export async function deleteWatchlistItemFromServer(
  token: string,
  id: number
): Promise<boolean> {
  try {
    const userId = getUserId();
    if (!userId) {
      console.error('No userId available');
      return false;
    }

    const response = await fetch(`${API_BASE_URL}/watchlist/${id}?userId=${userId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}

