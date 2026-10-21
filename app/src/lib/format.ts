import i18n from './i18n';
import type { Category, Difficulty, Ingredient, SuggestedRecipe } from './types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/** Convert digits to Bengali */
export const toBn = (n: number | string): string =>
  String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);

/** Localize number according to active or specified language */
export function toLocalizedNumber(n: number | string, lang?: string): string {
  const currentLang = lang || i18n.language || 'bn';
  if (currentLang === 'en') {
    return String(n);
  }
  return toBn(n);
}

export const DIFFICULTY_LABELS: Record<'bn' | 'en', Record<Difficulty, string>> = {
  bn: {
    easy: 'সহজ',
    medium: 'মাঝারি',
    hard: 'কঠিন',
  },
  en: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  },
};

export const DIFFICULTY_BN: Record<Difficulty, string> = DIFFICULTY_LABELS.bn;

export function getLocalizedDifficulty(diff: Difficulty, lang?: string): string {
  const l = (lang || i18n.language || 'bn') as 'bn' | 'en';
  return DIFFICULTY_LABELS[l]?.[diff] || DIFFICULTY_LABELS.bn[diff];
}

export function formatTime(min: number, lang?: string): string {
  const currentLang = (lang || i18n.language || 'bn') as 'bn' | 'en';
  if (currentLang === 'en') {
    if (min < 60) return `${min} mins`;
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m === 0 ? `${h} hr` : `${h} hr ${m} mins`;
  }

  if (min < 60) return `${toBn(min)} মিনিট`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${toBn(h)} ঘণ্টা` : `${toBn(h)} ঘণ্টা ${toBn(m)} মিনিট`;
}

export const CATEGORY_ORDER: Category[] = [
  'vegetable',
  'fruit',
  'fish',
  'meat_egg',
  'grain',
  'legume',
  'leafy',
  'dairy',
  'seafood',
  'root',
  'spice',
  'herb',
  'seed_nut',
  'condiment',
  'oil_fat',
  'baking',
  'lentil_grain',
  'processed',
  'staple',
  'other',
];

export const CATEGORY_LABELS: Record<'bn' | 'en', Record<string, string>> = {
  bn: {
    vegetable: 'সবজি',
    fruit: 'ফল',
    fish: 'মাছ',
    meat_egg: 'মাংস ও ডিম',
    grain: 'চাল ও শস্য',
    legume: 'ডাল ও বীজ',
    leafy: 'শাক',
    dairy: 'দুগ্ধজাত',
    seafood: 'সামুদ্রিক মাছ ও চিংড়ি',
    root: 'মূলজাতীয় সবজি',
    spice: 'মসলা',
    herb: 'ভেষজ ও পাতা',
    seed_nut: 'বাদাম ও বীজ',
    condiment: 'সস ও আচার',
    oil_fat: 'তেল ও ঘি',
    baking: 'বেকিং উপকরণ',
    lentil_grain: 'চাল-ডাল',
    processed: 'প্রক্রিয়াজাত',
    staple: 'ঘরের মসলাপাতি',
    other: 'অন্যান্য',
  },
  en: {
    vegetable: 'Vegetables',
    fruit: 'Fruits',
    fish: 'Fish',
    meat_egg: 'Meat & Eggs',
    grain: 'Grains & Rice',
    legume: 'Legumes & Pulses',
    leafy: 'Leafy Greens',
    dairy: 'Dairy',
    seafood: 'Seafood',
    root: 'Roots & Tubers',
    spice: 'Spices',
    herb: 'Herbs',
    seed_nut: 'Nuts & Seeds',
    condiment: 'Condiments',
    oil_fat: 'Oils & Fats',
    baking: 'Baking',
    lentil_grain: 'Lentils & Rice',
    processed: 'Processed',
    staple: 'Pantry & Spices',
    other: 'Others',
  },
};

export const CATEGORY_LABEL_BN: Record<string, string> = CATEGORY_LABELS.bn;

export function getLocalizedCategory(category: Category, lang?: string): string {
  const l = (lang || i18n.language || 'bn') as 'bn' | 'en';
  return CATEGORY_LABELS[l]?.[category] || CATEGORY_LABELS.bn[category] || category;
}

export const CATEGORY_EMOJI: Record<string, string> = {};

/** Get ingredient name based on language instance */
export function getIngredientName(item: Ingredient, lang?: string): string {
  const currentLang = lang || i18n.language || 'bn';
  if (currentLang === 'en') {
    return item.nameEn || item.nameBn;
  }
  return item.nameBn || item.nameEn;
}

/** Get recipe title based on language instance */
export function getRecipeName(
  recipe: SuggestedRecipe | { nameBn: string; nameEn?: string },
  lang?: string,
): string {
  const currentLang = lang || i18n.language || 'bn';
  if (currentLang === 'en') {
    return recipe.nameEn || recipe.nameBn;
  }
  return recipe.nameBn || recipe.nameEn || '';
}

/** Localized quick combos for the home screen */
export function getQuickCombos(lang?: string): { label: string; ids: string[] }[] {
  const currentLang = (lang || i18n.language || 'bn') as 'bn' | 'en';
  if (currentLang === 'en') {
    return [
      { label: 'Potato + Egg', ids: ['potato', 'egg'] },
      { label: 'Rice + Lentil + Veg', ids: ['rice', 'moong-dal', 'potato', 'cauliflower'] },
      { label: 'Chicken + Potato', ids: ['chicken', 'potato'] },
      { label: 'Brinjal', ids: ['brinjal'] },
    ];
  }
  return [
    { label: 'আলু + ডিম', ids: ['potato', 'egg'] },
    { label: 'চাল + ডাল + সবজি', ids: ['rice', 'moong-dal', 'potato', 'cauliflower'] },
    { label: 'মুরগি + আলু', ids: ['chicken', 'potato'] },
    { label: 'বেগুন', ids: ['brinjal'] },
  ];
}
