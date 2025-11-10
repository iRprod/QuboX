import type { TrustHint, TrustLevel } from '@/types/trust';
import type { Variant, Marketplace } from '@/types/marketplace';
import type { Region } from '@/types/region';

/**
 * Эвристики для определения trust уровня
 * 
 * В MVP используем простые правила:
 * - green: официальные магазины, высокий рейтинг
 * - yellow: средний уровень доверия
 * - red: низкий уровень доверия или отсутствие данных
 */

/**
 * Получить trust-hint для варианта поиска
 */
export function getTrustHint(
  variant: Variant,
  _query: string,
  region: Region | null,
  markets: Marketplace[]
): TrustHint {
  switch (variant) {
    case 'trusted':
      // Вариант "Надёжно" - всегда green с объяснением
      return {
        level: 'green',
        reason: 'Официальные магазины и проверенные продавцы',
      };

    case 'cheap':
      // Вариант "Дешево" - может быть желтым или красным
      // Зелёный только если есть официальные магазины
      if (markets.includes('wildberries') || markets.includes('ozon')) {
        return {
          level: 'yellow',
          reason: 'Низкие цены могут быть от неофициальных продавцов',
        };
      }
      return {
        level: 'yellow',
        reason: 'Самые низкие цены на маркетплейсах',
      };

    case 'fast':
      // Вариант "Быстро" - обычно зелёный или жёлтый
      if (region && (region.id === 'moscow' || region.id === 'spb')) {
        return {
          level: 'green',
          reason: 'Быстрая доставка в крупные города',
        };
      }
      return {
        level: 'yellow',
        reason: 'Скорость доставки зависит от региона',
      };

    default:
      return {
        level: 'yellow',
        reason: 'Проверьте отзывы и рейтинг продавца',
      };
  }
}

/**
 * Получить название цвета для trust level
 */
export function getTrustColor(level: TrustLevel): string {
  switch (level) {
    case 'green':
      return '#22c55e'; // green-500
    case 'yellow':
      return '#eab308'; // yellow-500
    case 'red':
      return '#ef4444'; // red-500
  }
}

