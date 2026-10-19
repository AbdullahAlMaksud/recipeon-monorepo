import type { Category, Difficulty } from './types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const toBn = (n: number | string): string =>
  String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);

export const DIFFICULTY_BN: Record<Difficulty, string> = {
  easy: 'সহজ',
  medium: 'মাঝারি',
  hard: 'কঠিন',
};

export function formatTime(min: number): string {
  if (min < 60) return `${toBn(min)} মিনিট`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${toBn(h)} ঘণ্টা` : `${toBn(h)} ঘণ্টা ${toBn(m)} মিনিট`;
}

export const CATEGORY_ORDER: Category[] = [
  'vegetable',
  'leafy',
  'fish',
  'meat_egg',
  'lentil_grain',
];

export const CATEGORY_LABEL_BN: Record<Category, string> = {
  vegetable: 'সবজি',
  leafy: 'শাক',
  fish: 'মাছ',
  meat_egg: 'মাংস ও ডিম',
  lentil_grain: 'চাল-ডাল',
  staple: 'ঘরের মসলাপাতি',
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  vegetable: '🥕',
  leafy: '🥬',
  fish: '🐟',
  meat_egg: '🍗',
  lentil_grain: '🍚',
  staple: '🧂',
};

/** One-tap starting points on the home screen. Ids must exist in the ingredient catalog. */
export const QUICK_COMBOS: { label: string; ids: string[] }[] = [
  { label: '🥔 আলু + 🥚 ডিম', ids: ['potato', 'egg'] },
  { label: '🍚 চাল + ডাল + সবজি', ids: ['rice', 'moong-dal', 'potato', 'cauliflower'] },
  { label: '🍗 মুরগি + আলু', ids: ['chicken', 'potato'] },
  { label: '🍆 বেগুন', ids: ['brinjal'] },
];
