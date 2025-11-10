import { Marketplace, Variant, DeeplinkResult } from '@/types/marketplace';
import { Region } from '@/types/region';
import { marketplaceConfigs } from '@/config/marketplaces';
import { getRegionCodeForMarketplace } from '@/config/regions';

/**
 * Генератор deeplink-ссылок для маркетплейсов
 * 
 * @param query - Поисковый запрос
 * @param variant - Вариант поиска (cheap/fast/trusted)
 * @param region - Регион пользователя (опционально)
 * @param markets - Список маркетплейсов (по умолчанию все)
 * @returns Массив ссылок для каждого маркетплейса
 */
export function buildDeeplinks(
  query: string,
  variant: Variant,
  region?: Region | null,
  markets?: Marketplace[]
): DeeplinkResult[] {
  if (!query.trim()) {
    return [];
  }

  const marketsToUse = markets ?? (Object.keys(marketplaceConfigs) as Marketplace[]);
  const results: DeeplinkResult[] = [];

  for (const market of marketsToUse) {
    const config = marketplaceConfigs[market];
    // Получаем код региона для конкретного маркетплейса
    const regionCode = region
      ? getRegionCodeForMarketplace(region.id, market)
      : undefined;

    let url: string;

    switch (variant) {
      case 'cheap':
        url = config.getCheapUrl(query, regionCode);
        break;
      case 'fast':
        url = config.getFastUrl(query, regionCode);
        break;
      case 'trusted':
        url = config.getTrustedUrl(query, regionCode);
        break;
      default:
        // Fallback: базовый URL с query
        url = `${config.baseUrl}/search?${config.queryParam}=${encodeURIComponent(query)}`;
    }

    results.push({
      market,
      url,
      name: config.name,
    });
  }

  return results;
}

