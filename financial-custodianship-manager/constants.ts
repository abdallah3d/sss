import { Settings } from './types';

export const CURRENCY_SYMBOLS: Record<Settings['currency'], string> = {
  SAR: 'ر.س',
  USD: '$',
  EUR: '€',
};

export const LOW_BALANCE_THRESHOLD = 0.10; // 10%
