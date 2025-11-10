import { Marketplace, MarketplaceConfig } from '@/types/marketplace';

/**
 * Конфигурация маркетплейсов с шаблонами URL и фильтрами
 * 
 * ⚠️ ВАЖНО: Параметры URL могут измениться. Рекомендуется протестировать вручную:
 * 1. Сделайте тестовый поиск на каждом маркетплейсе
 * 2. Проверьте параметры сортировки (цена, рейтинг) в адресной строке
 * 3. Проверьте параметры фильтров (доставка, регион)
 * 4. Обновите код в соответствии с актуальными параметрами
 * 
 * Текущая реализация основана на общедоступной информации и может требовать корректировки.
 */

const encodeQuery = (query: string): string => encodeURIComponent(query);

export const marketplaceConfigs: Record<Marketplace, MarketplaceConfig> = {
  wildberries: {
    name: 'Wildberries',
    baseUrl: 'https://www.wildberries.ru',
    queryParam: 'search',
    getCheapUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по цене по возрастанию
      let url = `https://www.wildberries.ru/catalog/0/search.aspx?search=${encoded}&sort=priceup`;
      if (region) {
        // Регион через dest параметр
        url += `&dest=${region}`;
      }
      return url;
    },
    getFastUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Фильтр по складу WB (быстрая доставка)
      let url = `https://www.wildberries.ru/catalog/0/search.aspx?search=${encoded}&sort=popular`;
      if (region) {
        url += `&dest=${region}`;
      }
      return url;
    },
    getTrustedUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по рейтингу
      let url = `https://www.wildberries.ru/catalog/0/search.aspx?search=${encoded}&sort=rate`;
      if (region) {
        url += `&dest=${region}`;
      }
      return url;
    },
  },

  ozon: {
    name: 'Ozon',
    baseUrl: 'https://www.ozon.ru',
    queryParam: 'text',
    getCheapUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по цене
      let url = `https://www.ozon.ru/search/?text=${encoded}&sorting=price`;
      if (region) {
        url += `&region=${region}`;
      }
      return url;
    },
    getFastUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Фильтр доставки Ozon (express)
      let url = `https://www.ozon.ru/search/?text=${encoded}&delivery_variant=1`;
      if (region) {
        url += `&region=${region}`;
      }
      return url;
    },
    getTrustedUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по рейтингу
      let url = `https://www.ozon.ru/search/?text=${encoded}&sorting=rating`;
      if (region) {
        url += `&region=${region}`;
      }
      return url;
    },
  },

  market: {
    name: 'Яндекс.Маркет',
    baseUrl: 'https://market.yandex.ru',
    queryParam: 'text',
    getCheapUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по цене
      let url = `https://market.yandex.ru/search?text=${encoded}&how=aprice`;
      if (region) {
        url += `&lr=${region}`;
      }
      return url;
    },
    getFastUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Фильтр быстрой доставки (express)
      let url = `https://market.yandex.ru/search?text=${encoded}&express-delivery=1`;
      if (region) {
        url += `&lr=${region}`;
      }
      return url;
    },
    getTrustedUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Фильтр по рейтингу и отзывам
      let url = `https://market.yandex.ru/search?text=${encoded}&how=rorp`;
      if (region) {
        url += `&lr=${region}`;
      }
      return url;
    },
  },

  megamarket: {
    name: 'СберМегаМаркет',
    baseUrl: 'https://megamarket.ru',
    queryParam: 'q',
    getCheapUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по цене
      let url = `https://megamarket.ru/catalog/?q=${encoded}&sort=1`;
      if (region) {
        url += `&geoId=${region}`;
      }
      return url;
    },
    getFastUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Фильтр быстрой доставки
      let url = `https://megamarket.ru/catalog/?q=${encoded}&fastDelivery=true`;
      if (region) {
        url += `&geoId=${region}`;
      }
      return url;
    },
    getTrustedUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по рейтингу
      let url = `https://megamarket.ru/catalog/?q=${encoded}&sort=3`;
      if (region) {
        url += `&geoId=${region}`;
      }
      return url;
    },
  },

  kazanexpress: {
    name: 'KazanExpress',
    baseUrl: 'https://kazanexpress.ru',
    queryParam: 'query',
    getCheapUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по цене
      let url = `https://kazanexpress.ru/search?query=${encoded}&sort=cheap`;
      // KazanExpress работает в основном в регионе Татарстана
      if (region) {
        url += `&cityId=${region}`;
      }
      return url;
    },
    getFastUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Основная доставка - быстрая по умолчанию
      let url = `https://kazanexpress.ru/search?query=${encoded}`;
      if (region) {
        url += `&cityId=${region}`;
      }
      return url;
    },
    getTrustedUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по популярности/рейтингу
      let url = `https://kazanexpress.ru/search?query=${encoded}&sort=popular`;
      if (region) {
        url += `&cityId=${region}`;
      }
      return url;
    },
  },

  lamoda: {
    name: 'Lamoda',
    baseUrl: 'https://www.lamoda.ru',
    queryParam: 'q',
    getCheapUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по цене
      let url = `https://www.lamoda.ru/catalogsearch/result/?q=${encoded}&sort=price_asc`;
      if (region) {
        url += `&city=${region}`;
      }
      return url;
    },
    getFastUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Lamoda обычно быстрая доставка по умолчанию
      let url = `https://www.lamoda.ru/catalogsearch/result/?q=${encoded}`;
      if (region) {
        url += `&city=${region}`;
      }
      return url;
    },
    getTrustedUrl: (query: string, region?: string) => {
      const encoded = encodeQuery(query);
      // Сортировка по популярности
      let url = `https://www.lamoda.ru/catalogsearch/result/?q=${encoded}&sort=popular`;
      if (region) {
        url += `&city=${region}`;
      }
      return url;
    },
  },
};

