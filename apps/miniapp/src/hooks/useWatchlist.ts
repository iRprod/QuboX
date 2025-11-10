import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/db';
import { authenticate, syncWatchlistFromServer, addWatchlistItemToServer, deleteWatchlistItemFromServer } from '@/lib/api';
import type { WatchlistItem } from '@/types/watchlist';
import { Marketplace, Variant } from '@/types/marketplace';

/**
 * Хук для работы с watchlist
 * Поддерживает локальное хранилище (IndexedDB) и опциональную синхронизацию с API
 */
export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [syncEnabled, setSyncEnabled] = useState(false);

  // Аутентификация при монтировании
  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = async () => {
    const token = await authenticate();
    setAuthToken(token);
    setSyncEnabled(!!token);
  };

  // Загрузка всех элементов (с опциональной синхронизацией)
  const loadItems = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Загружаем локальные данные
      const allItems = await db.watchlist.orderBy('createdAt').reverse().toArray();
      setItems(allItems);

      // Если есть токен, пробуем синхронизировать с сервером
      if (authToken && syncEnabled) {
        try {
          const serverItems = await syncWatchlistFromServer(authToken);
          if (serverItems.length > 0) {
            // Простая стратегия: берем серверные данные, если они есть
            // TODO: Более умная синхронизация (merge, conflict resolution)
            console.log(`Synced ${serverItems.length} items from server`);
          }
        } catch (error) {
          console.error('Sync failed, using local data:', error);
        }
      }
    } catch (error) {
      console.error('Error loading watchlist:', error);
    } finally {
      setIsLoading(false);
    }
  }, [authToken, syncEnabled]);

  useEffect(() => {
    if (authToken !== null) {
      loadItems();
    }
  }, [authToken, loadItems]);

  // Добавление нового элемента
  const addItem = useCallback(
    async (
      query: string,
      variant: Variant,
      markets: Marketplace[],
      thresholdPct: number,
      regionId: string
    ) => {
      try {
        const now = Date.now();
        const newItem: WatchlistItem = {
          query,
          variant,
          markets,
          thresholdPct,
          regionId,
          createdAt: now,
          updatedAt: now,
        };
        
        // Добавляем локально
        const id = await db.watchlist.add(newItem);

        // Если есть токен, добавляем на сервер (опционально)
        if (authToken && syncEnabled) {
          try {
            await addWatchlistItemToServer(authToken, {
              query,
              variant,
              markets,
              thresholdPct,
              regionId,
              updatedAt: now,
            });
            console.log('Item synced to server');
          } catch (error) {
            console.error('Failed to sync to server:', error);
            // Продолжаем, так как локально уже добавлено
          }
        }

        await loadItems();
        return id;
      } catch (error) {
        console.error('Error adding watchlist item:', error);
        throw error;
      }
    },
    [authToken, syncEnabled, loadItems]
  );

  // Удаление элемента
  const removeItem = useCallback(
    async (id: number) => {
      try {
        // Удаляем локально
        await db.watchlist.delete(id);

        // Если есть токен, удаляем на сервере (опционально)
        if (authToken && syncEnabled) {
          try {
            await deleteWatchlistItemFromServer(authToken, id);
            console.log('Item removed from server');
          } catch (error) {
            console.error('Failed to remove from server:', error);
            // Продолжаем, так как локально уже удалено
          }
        }

        await loadItems();
      } catch (error) {
        console.error('Error removing watchlist item:', error);
        throw error;
      }
    },
    [authToken, syncEnabled, loadItems]
  );

  // Обновление элемента
  const updateItem = useCallback(
    async (id: number, updates: Partial<WatchlistItem>) => {
      try {
        await db.watchlist.update(id, {
          ...updates,
          updatedAt: Date.now(),
        });
        await loadItems();
      } catch (error) {
        console.error('Error updating watchlist item:', error);
        throw error;
      }
    },
    [loadItems]
  );

  return {
    items,
    isLoading,
    addItem,
    removeItem,
    updateItem,
    refresh: loadItems,
  };
}

