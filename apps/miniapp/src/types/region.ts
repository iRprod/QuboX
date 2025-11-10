/**
 * Типы для работы с регионами
 */

export interface Region {
  id: string;
  name: string;
  // Маппинг регионов для каждого маркетплейса
  marketplaces: {
    wildberries?: string;
    ozon?: string;
    market?: string;
    megamarket?: string;
    kazanexpress?: string;
    lamoda?: string;
  };
}

export type RegionMap = Record<string, Region>;

