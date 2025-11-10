/**
 * Типы для маркетплейсов и вариантов поиска
 */

export type Marketplace = 
  | 'wildberries'
  | 'ozon'
  | 'market'
  | 'megamarket'
  | 'kazanexpress'
  | 'lamoda';

export type Variant = 'cheap' | 'fast' | 'trusted';

export interface DeeplinkResult {
  market: Marketplace;
  url: string;
  name: string;
}

export interface MarketplaceConfig {
  name: string;
  baseUrl: string;
  queryParam: string;
  getCheapUrl: (query: string, region?: string) => string;
  getFastUrl: (query: string, region?: string) => string;
  getTrustedUrl: (query: string, region?: string) => string;
}

