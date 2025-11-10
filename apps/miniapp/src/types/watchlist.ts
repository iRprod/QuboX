import { Marketplace, Variant } from './marketplace';

/**
 * Типы для watchlist (отслеживания товаров)
 */

export interface WatchlistItem {
  id?: number; // Автоинкремент от Dexie
  query: string;
  variant: Variant;
  markets: Marketplace[];
  thresholdPct: number; // Порог падения цены в процентах
  regionId: string;
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}

