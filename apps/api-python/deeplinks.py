"""
Генератор deeplink-ссылок с partner subid
"""
from urllib.parse import urlencode, urlparse, parse_qs, urlunparse
from typing import List, Dict, Literal
import json


Variant = Literal["cheap", "fast", "trusted"]


def get_partner_subids(partner_subids_json: str) -> Dict[str, str]:
    """
    Парсинг партнёрских subid из JSON строки
    """
    if not partner_subids_json or partner_subids_json == "{}":
        print("⚠️ PARTNER_SUBIDS not set, partner links will not include subid")
        return {}
    
    try:
        return json.loads(partner_subids_json)
    except json.JSONDecodeError as e:
        print(f"❌ Failed to parse PARTNER_SUBIDS: {e}")
        return {}


def add_partner_subid(url: str, marketplace: str, partner_subids: Dict[str, str]) -> str:
    """
    Добавляет partner subid в URL
    """
    subid = partner_subids.get(marketplace)
    if not subid:
        return url
    
    # Парсим URL
    parsed = urlparse(url)
    query_params = parse_qs(parsed.query, keep_blank_values=True)
    
    # Добавляем subid (TODO: для каждого маркетплейса правильный параметр)
    query_params['subid'] = [subid]
    
    # Собираем обратно URL
    new_query = urlencode(query_params, doseq=True)
    return urlunparse((
        parsed.scheme,
        parsed.netloc,
        parsed.path,
        parsed.params,
        new_query,
        parsed.fragment
    ))


def build_base_deeplink(
    query: str,
    variant: Variant,
    marketplace: str,
    region_id: str = ""
) -> str:
    """
    Базовая генерация deeplink
    В продакшене использовать полную логику из frontend config/marketplaces.ts
    """
    from urllib.parse import quote_plus
    
    encoded = quote_plus(query)
    
    base_urls = {
        "wildberries": "https://www.wildberries.ru/catalog/0/search.aspx",
        "ozon": "https://www.ozon.ru/search/",
        "yandex": "https://market.yandex.ru/search",
        "sber": "https://megamarket.ru/catalog/",
        "kazanexpress": "https://kazanexpress.ru/search",
        "lamoda": "https://www.lamoda.ru/catalogsearch/result/",
    }
    
    query_params_map = {
        "wildberries": "search",
        "ozon": "text",
        "yandex": "text",
        "sber": "q",
        "kazanexpress": "query",
        "lamoda": "q",
    }
    
    base_url = base_urls.get(marketplace, base_urls["wildberries"])
    param_name = query_params_map.get(marketplace, "query")
    
    url = f"{base_url}?{param_name}={encoded}"
    
    # Добавляем параметры варианта (упрощенно)
    if variant == "cheap":
        url += "&sort=price"
    
    if region_id:
        url += f"&region={region_id}"
    
    return url


def build_deeplinks_with_partner(
    query: str,
    variant: Variant,
    region_id: str = "",
    partner_subids_json: str = "{}"
) -> List[Dict[str, str]]:
    """
    Генерация deeplink-ссылок с partner subid для всех маркетплейсов
    
    Returns:
        List of {"market": "...", "name": "...", "url": "..."}
    """
    marketplaces = ["wildberries", "ozon", "yandex", "sber", "kazanexpress", "lamoda"]
    names = {
        "wildberries": "Wildberries",
        "ozon": "Ozon",
        "yandex": "Яндекс.Маркет",
        "sber": "СберМегаМаркет",
        "kazanexpress": "KazanExpress",
        "lamoda": "Lamoda",
    }
    
    partner_subids = get_partner_subids(partner_subids_json)
    
    results = []
    for marketplace in marketplaces:
        url = build_base_deeplink(query, variant, marketplace, region_id)
        url = add_partner_subid(url, marketplace, partner_subids)
        
        results.append({
            "market": marketplace,
            "name": names.get(marketplace, marketplace),
            "url": url,
        })
    
    return results

