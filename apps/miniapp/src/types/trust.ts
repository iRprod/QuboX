/**
 * Типы для trust-hint (индикатор надежности)
 */

export type TrustLevel = 'green' | 'yellow' | 'red';

export interface TrustHint {
  level: TrustLevel;
  reason: string; // Краткое объяснение (1 строка)
}

