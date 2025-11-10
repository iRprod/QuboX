import { Region, RegionMap } from '@/types/region';

/**
 * Таблица соответствий регионов для маркетплейсов
 * 
 * Минимальный набор популярных городов для MVP
 * 
 * ⚠️ ВАЖНО: Коды регионов требуют ручной проверки:
 * - Wildberries: dest parameter (числовой код региона) - проверено для Москвы (77)
 * - Ozon: region parameter - требует проверки формата
 * - Яндекс.Маркет: lr parameter (числовой код) - проверено для Москвы (213)
 * - СберМегаМаркет: geoId parameter - требует проверки
 * - KazanExpress: cityId parameter - требует проверки
 * - Lamoda: city parameter - требует проверки
 * 
 * Рекомендуется протестировать URL для каждого города и маркетплейса вручную.
 */

export const regions: RegionMap = {
  moscow: {
    id: 'moscow',
    name: 'Москва',
    marketplaces: {
      wildberries: '77', // Код региона для WB (нужно проверить)
      ozon: 'moscow',
      market: '213', // Яндекс.Маркет использует clid или другой формат
      megamarket: 'moscow',
      kazanexpress: 'moscow',
      lamoda: 'moscow',
    },
  },
  spb: {
    id: 'spb',
    name: 'Санкт-Петербург',
    marketplaces: {
      wildberries: '78',
      ozon: 'spb',
      market: '2',
      megamarket: 'spb',
      kazanexpress: 'spb',
      lamoda: 'spb',
    },
  },
  kazan: {
    id: 'kazan',
    name: 'Казань',
    marketplaces: {
      wildberries: '16',
      ozon: 'kazan',
      market: '43',
      megamarket: 'kazan',
      kazanexpress: 'kazan',
      lamoda: 'kazan',
    },
  },
  ekb: {
    id: 'ekb',
    name: 'Екатеринбург',
    marketplaces: {
      wildberries: '66',
      ozon: 'ekb',
      market: '54',
      megamarket: 'ekb',
      kazanexpress: 'ekb',
      lamoda: 'ekb',
    },
  },
  nnovgorod: {
    id: 'nnovgorod',
    name: 'Нижний Новгород',
    marketplaces: {
      wildberries: '52',
      ozon: 'nnovgorod',
      market: '47',
      megamarket: 'nnovgorod',
      kazanexpress: 'nnovgorod',
      lamoda: 'nnovgorod',
    },
  },
  novosibirsk: {
    id: 'novosibirsk',
    name: 'Новосибирск',
    marketplaces: {
      wildberries: '54',
      ozon: 'novosibirsk',
      market: '65',
      megamarket: 'novosibirsk',
      kazanexpress: 'novosibirsk',
      lamoda: 'novosibirsk',
    },
  },
  samara: {
    id: 'samara',
    name: 'Самара',
    marketplaces: {
      wildberries: '63',
      ozon: 'samara',
      market: '51',
      megamarket: 'samara',
      kazanexpress: 'samara',
      lamoda: 'samara',
    },
  },
  rostov: {
    id: 'rostov',
    name: 'Ростов-на-Дону',
    marketplaces: {
      wildberries: '61',
      ozon: 'rostov',
      market: '39',
      megamarket: 'rostov',
      kazanexpress: 'rostov',
      lamoda: 'rostov',
    },
  },
};

/**
 * Дефолтный регион (Москва)
 */
export const DEFAULT_REGION_ID = 'moscow';

/**
 * Получить регион по ID
 */
export function getRegionById(id: string): Region | undefined {
  return regions[id];
}

/**
 * Получить список всех регионов
 */
export function getAllRegions(): Region[] {
  return Object.values(regions);
}

/**
 * Получить код региона для конкретного маркетплейса
 */
export function getRegionCodeForMarketplace(
  regionId: string,
  marketplace: 'wildberries' | 'ozon' | 'market' | 'megamarket' | 'kazanexpress' | 'lamoda'
): string | undefined {
  const region = regions[regionId];
  if (!region) return undefined;
  return region.marketplaces[marketplace];
}

