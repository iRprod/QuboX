import Dexie, { type Table } from 'dexie';
import type { WatchlistItem } from '@/types/watchlist';

/**
 * База данных IndexedDB для хранения watchlist
 */
class MarketplaceBotDB extends Dexie {
  watchlist!: Table<WatchlistItem>;

  constructor() {
    super('MarketplaceBotDB');
    this.version(1).stores({
      watchlist: '++id, query, variant, regionId, createdAt',
    });
  }
}

export const db = new MarketplaceBotDB();

