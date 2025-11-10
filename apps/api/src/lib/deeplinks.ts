/**
 * Генератор deeplink-ссылок с partner subid
 * 
 * В продакшене использовать реальные partner subid из конфига
 */

interface DeeplinkResult {
  market: string;
  url: string;
  name: string;
}

/**
 * Получает партнёрские subid из переменной окружения или возвращает пустой объект
 * Формат: JSON-объект {"wb":"subid1","ozon":"subid2",...}
 */
function getPartnerSubids(partnerSubidsJson?: string): Record<string, string> {
  if (!partnerSubidsJson) {
    console.warn('⚠️ PARTNER_SUBIDS not set, partner links will not include subid');
    return {};
  }

  try {
    return JSON.parse(partnerSubidsJson);
  } catch (error) {
    console.error('❌ Failed to parse PARTNER_SUBIDS:', error);
    return {};
  }
}

/**
 * Добавляет partner subid в URL
 */
function addPartnerSubid(url: string, marketplace: string, partnerSubids: Record<string, string>): string {
  const subid = partnerSubids[marketplace];
  if (!subid) return url;

  const urlObj = new URL(url);
  // Добавляем subid в зависимости от маркетплейса
  // Формат параметра может отличаться для каждого маркетплейса
  // TODO: Для каждого маркетплейса использовать правильный параметр (aff_id, subid и т.д.)
  urlObj.searchParams.set('subid', subid);
  return urlObj.toString();
}

/**
 * Базовая генерация deeplink (упрощенная версия)
 * В продакшене использовать полную логику из frontend
 */
function buildBaseDeeplink(
  query: string,
  variant: 'cheap' | 'fast' | 'trusted',
  marketplace: string,
  regionId?: string
): string {
  const encoded = encodeURIComponent(query);
  const baseUrls: Record<string, string> = {
    wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx',
    ozon: 'https://www.ozon.ru/search/',
    market: 'https://market.yandex.ru/search',
    megamarket: 'https://megamarket.ru/catalog/',
    kazanexpress: 'https://kazanexpress.ru/search',
    lamoda: 'https://www.lamoda.ru/catalogsearch/result/',
  };

  const queryParams: Record<string, string> = {
    wildberries: 'search',
    ozon: 'text',
    market: 'text',
    megamarket: 'q',
    kazanexpress: 'query',
    lamoda: 'q',
  };

  const baseUrl = baseUrls[marketplace] || baseUrls.wildberries;
  const param = queryParams[marketplace] || 'query';
  let url = `${baseUrl}?${param}=${encoded}`;

  // Добавляем параметры варианта и региона (упрощенно)
  if (variant === 'cheap') {
    url += '&sort=price';
  }
  if (regionId) {
    url += `&region=${regionId}`;
  }

  return url;
}

/**
 * Генерация deeplink-ссылок с partner subid
 */
export async function buildDeeplinksWithPartner(
  query: string,
  variant: 'cheap' | 'fast' | 'trusted',
  regionId?: string,
  partnerSubidsJson?: string
): Promise<DeeplinkResult[]> {
  const marketplaces = ['wildberries', 'ozon', 'market', 'megamarket', 'kazanexpress', 'lamoda'];
  const names: Record<string, string> = {
    wildberries: 'Wildberries',
    ozon: 'Ozon',
    market: 'Яндекс.Маркет',
    megamarket: 'СберМегаМаркет',
    kazanexpress: 'KazanExpress',
    lamoda: 'Lamoda',
  };

  const partnerSubids = getPartnerSubids(partnerSubidsJson);

  return marketplaces.map((marketplace) => {
    let url = buildBaseDeeplink(query, variant, marketplace, regionId);
    url = addPartnerSubid(url, marketplace, partnerSubids);

    return {
      market: marketplace,
      url,
      name: names[marketplace] || marketplace,
    };
  });
}

