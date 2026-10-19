import type { Ingredient } from '../schema';

export const INGREDIENTS: Ingredient[] = [
  // সবজি
  { id: 'potato', nameBn: 'আলু', nameEn: 'Potato', category: 'vegetable', emoji: '🥔' },
  { id: 'brinjal', nameBn: 'বেগুন', nameEn: 'Brinjal', category: 'vegetable', emoji: '🍆' },
  { id: 'tomato', nameBn: 'টমেটো', nameEn: 'Tomato', category: 'vegetable', emoji: '🍅' },
  { id: 'cauliflower', nameBn: 'ফুলকপি', nameEn: 'Cauliflower', category: 'vegetable', emoji: '🥦' },
  { id: 'cabbage', nameBn: 'বাঁধাকপি', nameEn: 'Cabbage', category: 'vegetable', emoji: '🥬' },
  { id: 'green-peas', nameBn: 'মটরশুঁটি', nameEn: 'Green peas', category: 'vegetable', emoji: '🟢' },
  { id: 'carrot', nameBn: 'গাজর', nameEn: 'Carrot', category: 'vegetable', emoji: '🥕' },
  { id: 'bottle-gourd', nameBn: 'লাউ', nameEn: 'Bottle gourd', category: 'vegetable', emoji: '🥒' },
  { id: 'pumpkin', nameBn: 'মিষ্টি কুমড়া', nameEn: 'Pumpkin', category: 'vegetable', emoji: '🎃' },
  { id: 'bitter-gourd', nameBn: 'করলা', nameEn: 'Bitter gourd', category: 'vegetable', emoji: '🥒' },
  { id: 'pointed-gourd', nameBn: 'পটল', nameEn: 'Pointed gourd', category: 'vegetable', emoji: '🥒' },
  { id: 'okra', nameBn: 'ঢেঁড়স', nameEn: 'Okra', category: 'vegetable', emoji: '🌿' },
  { id: 'yardlong-bean', nameBn: 'বরবটি', nameEn: 'Yardlong bean', category: 'vegetable', emoji: '🫘' },
  { id: 'raw-papaya', nameBn: 'কাঁচা পেঁপে', nameEn: 'Raw papaya', category: 'vegetable', emoji: '🍈' },

  // শাক
  { id: 'spinach', nameBn: 'পালং শাক', nameEn: 'Spinach', category: 'leafy', emoji: '🥬' },

  // মাছ
  { id: 'rui-fish', nameBn: 'রুই মাছ', nameEn: 'Rui (carp)', category: 'fish', emoji: '🐟' },
  { id: 'hilsa', nameBn: 'ইলিশ মাছ', nameEn: 'Hilsa', category: 'fish', emoji: '🐟' },
  { id: 'shrimp', nameBn: 'চিংড়ি', nameEn: 'Shrimp', category: 'fish', emoji: '🦐' },

  // মাংস ও ডিম
  { id: 'egg', nameBn: 'ডিম', nameEn: 'Egg', category: 'meat_egg', emoji: '🥚' },
  { id: 'chicken', nameBn: 'মুরগি', nameEn: 'Chicken', category: 'meat_egg', emoji: '🍗' },
  { id: 'beef', nameBn: 'গরুর মাংস', nameEn: 'Beef', category: 'meat_egg', emoji: '🥩' },

  // চাল-ডাল
  { id: 'rice', nameBn: 'চাল', nameEn: 'Rice', category: 'lentil_grain', emoji: '🍚' },
  { id: 'red-lentil', nameBn: 'মসুর ডাল', nameEn: 'Red lentil', category: 'lentil_grain', emoji: '🫘' },
  { id: 'moong-dal', nameBn: 'মুগ ডাল', nameEn: 'Moong dal', category: 'lentil_grain', emoji: '🫘' },

  // ঘরে সবসময় থাকে ধরে নেওয়া হয় (পিকারে দেখানো হয় না)
  { id: 'onion', nameBn: 'পেঁয়াজ', nameEn: 'Onion', category: 'staple', emoji: '🧅', staple: true },
  { id: 'garlic', nameBn: 'রসুন', nameEn: 'Garlic', category: 'staple', emoji: '🧄', staple: true },
  { id: 'ginger', nameBn: 'আদা', nameEn: 'Ginger', category: 'staple', emoji: '🟤', staple: true },
  { id: 'green-chili', nameBn: 'কাঁচা মরিচ', nameEn: 'Green chili', category: 'staple', emoji: '🌶️', staple: true },
  { id: 'oil', nameBn: 'তেল', nameEn: 'Oil', category: 'staple', emoji: '🛢️', staple: true },
  { id: 'salt', nameBn: 'লবণ', nameEn: 'Salt', category: 'staple', emoji: '🧂', staple: true },
  { id: 'turmeric', nameBn: 'হলুদ গুঁড়া', nameEn: 'Turmeric powder', category: 'staple', emoji: '🟡', staple: true },
  { id: 'chili-powder', nameBn: 'মরিচ গুঁড়া', nameEn: 'Chili powder', category: 'staple', emoji: '🌶️', staple: true },
  { id: 'cumin-powder', nameBn: 'জিরা গুঁড়া', nameEn: 'Cumin powder', category: 'staple', emoji: '🟤', staple: true },
  { id: 'coriander-powder', nameBn: 'ধনিয়া গুঁড়া', nameEn: 'Coriander powder', category: 'staple', emoji: '🟢', staple: true },
];

export const INGREDIENTS_BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));
