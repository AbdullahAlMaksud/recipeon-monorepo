import type { CatalogRecipe, Ingredient } from './schema';
import { getIngredientsCollection, getRecipesCollection } from './db';

// Fallback seed data for offline development or initial testing if MongoDB is unavailable
const FALLBACK_INGREDIENTS: Ingredient[] = [
  { id: 'potato', slug: 'potato', nameBn: 'আলু', nameEn: 'Potato', category: 'vegetable', emoji: '🥔', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=240&auto=format&fit=crop&q=80' },
  { id: 'brinjal', slug: 'brinjal', nameBn: 'বেগুন', nameEn: 'Brinjal', category: 'vegetable', emoji: '🍆', image: 'https://images.unsplash.com/photo-1605330440072-2432ec4e5d66?w=240&auto=format&fit=crop&q=80' },
  { id: 'tomato', slug: 'tomato', nameBn: 'টমেটো', nameEn: 'Tomato', category: 'vegetable', emoji: '🍅', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=240&auto=format&fit=crop&q=80' },
  { id: 'cauliflower', slug: 'cauliflower', nameBn: 'ফুলকপি', nameEn: 'Cauliflower', category: 'vegetable', emoji: '🥦', image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=240&auto=format&fit=crop&q=80' },
  { id: 'cabbage', slug: 'cabbage', nameBn: 'বাঁধাকপি', nameEn: 'Cabbage', category: 'vegetable', emoji: '🥬', image: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=240&auto=format&fit=crop&q=80' },
  { id: 'carrot', slug: 'carrot', nameBn: 'গাজর', nameEn: 'Carrot', category: 'vegetable', emoji: '🥕', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=240&auto=format&fit=crop&q=80' },
  { id: 'spinach', slug: 'spinach', nameBn: 'পালং শাক', nameEn: 'Spinach', category: 'leafy', emoji: '🥬', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=240&auto=format&fit=crop&q=80' },
  { id: 'egg', slug: 'egg', nameBn: 'ডিম', nameEn: 'Egg', category: 'meat_egg', emoji: '🥚', image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=240&auto=format&fit=crop&q=80' },
  { id: 'chicken', slug: 'chicken', nameBn: 'মুরগি', nameEn: 'Chicken', category: 'meat_egg', emoji: '🍗', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=240&auto=format&fit=crop&q=80' },
  { id: 'beef', slug: 'beef', nameBn: 'গরুর মাংস', nameEn: 'Beef', category: 'meat_egg', emoji: '🥩', image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=240&auto=format&fit=crop&q=80' },
  { id: 'rui-fish', slug: 'rui-fish', nameBn: 'রুই মাছ', nameEn: 'Rui', category: 'fish', emoji: '🐟', image: 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?w=240&auto=format&fit=crop&q=80' },
  { id: 'shrimp', slug: 'shrimp', nameBn: 'চিংড়ি', nameEn: 'Shrimp', category: 'fish', emoji: '🦐', image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=240&auto=format&fit=crop&q=80' },
  { id: 'rice', slug: 'rice', nameBn: 'চাল', nameEn: 'Rice', category: 'lentil_grain', emoji: '🍚', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=240&auto=format&fit=crop&q=80' },
  { id: 'red-lentil', slug: 'red-lentil', nameBn: 'মসুর ডাল', nameEn: 'Red lentil', category: 'lentil_grain', emoji: '🫘', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=240&auto=format&fit=crop&q=80' },
  { id: 'moong-dal', slug: 'moong-dal', nameBn: 'মুগ ডাল', nameEn: 'Moong dal', category: 'lentil_grain', emoji: '🫘', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=240&auto=format&fit=crop&q=80' },
  { id: 'onion', slug: 'onion', nameBn: 'পেঁয়াজ', nameEn: 'Onion', category: 'staple', emoji: '🧅', staple: true, image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=240&auto=format&fit=crop&q=80' },
  { id: 'oil', slug: 'oil', nameBn: 'তেল', nameEn: 'Oil', category: 'staple', emoji: '🛢️', staple: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=240&auto=format&fit=crop&q=80' },
  { id: 'salt', slug: 'salt', nameBn: 'লবণ', nameEn: 'Salt', category: 'staple', emoji: '🧂', staple: true, image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=240&auto=format&fit=crop&q=80' },
  { id: 'turmeric', slug: 'turmeric', nameBn: 'হলুদ গুঁড়া', nameEn: 'Turmeric powder', category: 'staple', emoji: '🟡', staple: true, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=240&auto=format&fit=crop&q=80' },
  { id: 'green-chili', slug: 'green-chili', nameBn: 'কাঁচা মরিচ', nameEn: 'Green chili', category: 'staple', emoji: '🌶️', staple: true, image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=240&auto=format&fit=crop&q=80' },
];

const FALLBACK_RECIPES: CatalogRecipe[] = [
  {
    id: 'dimer-jhol',
    slug: 'dimer-jhol',
    nameBn: 'আলু দিয়ে ডিমের ঝোল',
    nameEn: 'Egg Curry with Potato',
    emoji: '🥚',
    descriptionBn: 'ডিম ও আলুর পাতলা ঝোল, প্রতিদিনের ভাতের সাথে অত্যন্ত জনপ্রিয়।',
    cookTimeMin: 35,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { itemId: 'egg', ingredientSlug: 'egg', qtyBn: '৪টি, সেদ্ধ', image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'potato', ingredientSlug: 'potato', qtyBn: '২টি, ডুমো করে কাটা', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'onion', ingredientSlug: 'onion', qtyBn: '১টি, বাটা', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'oil', ingredientSlug: 'oil', qtyBn: '২ টেবিল-চামচ', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'salt', ingredientSlug: 'salt', qtyBn: 'স্বাদমতো', image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'turmeric', ingredientSlug: 'turmeric', qtyBn: 'আধা চা-চামচ', image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=240&auto=format&fit=crop&q=80' },
    ],
    stepsBn: [
      'সেদ্ধ ডিম ও আলুর টুকরো সামান্য হলুদ ও লবণ মাখিয়ে তেলে হালকা লালচে করে ভেজে তুলে রাখুন।',
      'একই তেলে পেঁয়াজবাটা ও মসলা দিয়ে কষিয়ে আলু ও ডিম দিন এবং ঝোল ফুটে উঠলে নামিয়ে নিন।',
    ],
    tipsBn: 'ডিম হালকা ভাজলে ভেতরের স্বাদ অক্ষুণ্ণ থাকে।',
    videoQuery: 'আলু দিয়ে ডিমের ঝোল রেসিপি',
  },
  {
    id: 'sobji-khichuri',
    slug: 'sobji-khichuri',
    nameBn: 'সবজি খিচুড়ি',
    nameEn: 'Vegetable Khichuri',
    emoji: '🍲',
    descriptionBn: 'চাল ও ডাল দিয়ে তৈরি খিচুড়ি।',
    cookTimeMin: 40,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { itemId: 'rice', ingredientSlug: 'rice', qtyBn: '১ কাপ', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'moong-dal', ingredientSlug: 'moong-dal', qtyBn: 'আধা কাপ', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'potato', ingredientSlug: 'potato', qtyBn: '১টি', optional: true, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'oil', ingredientSlug: 'oil', qtyBn: '২ টেবিল-চামচ', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=240&auto=format&fit=crop&q=80' },
      { itemId: 'salt', ingredientSlug: 'salt', qtyBn: 'স্বাদমতো', image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=240&auto=format&fit=crop&q=80' },
    ],
    stepsBn: [
      'মুগ ডাল হালকা ভেজে চালের সাথে ধুয়ে জল ঝরিয়ে রাখুন।',
      'হাঁড়িতে তেল গরম করে চাল-ডাল কষিয়ে গরম পানি দিয়ে ফুটতে দিন।',
    ],
    tipsBn: 'গরম গরম ঘি ছড়িয়ে পরিবেশন করুন।',
    videoQuery: 'সবজি খিচুড়ি রেসিপি',
  },
];

export const INGREDIENTS: Ingredient[] = [...FALLBACK_INGREDIENTS];
export const INGREDIENTS_BY_ID = new Map<string, Ingredient>();
export const RECIPES: CatalogRecipe[] = [...FALLBACK_RECIPES];

function populateIngredientsMap(items: Ingredient[]) {
  INGREDIENTS_BY_ID.clear();
  for (const item of items) {
    if (item.id) INGREDIENTS_BY_ID.set(item.id, item);
    if (item.slug) INGREDIENTS_BY_ID.set(item.slug, item);
    if (item._id) INGREDIENTS_BY_ID.set(item._id, item);
  }
}

populateIngredientsMap(INGREDIENTS);

export async function loadIngredients(): Promise<Ingredient[]> {
  const col = getIngredientsCollection();
  if (!col) return INGREDIENTS;

  try {
    const docs = await col.find({}).toArray();
    if (docs && docs.length > 0) {
      const normalized: Ingredient[] = docs.map((doc: any) => {
        const id = doc.slug || doc.id || String(doc._id);
        const isStaple = doc.staple !== undefined ? Boolean(doc.staple) : doc.category === 'staple';
        return {
          _id: doc._id ? String(doc._id) : undefined,
          slug: doc.slug || id,
          id,
          nameBn: doc.nameBn,
          nameEn: doc.nameEn,
          category: doc.category,
          image: doc.image || doc.imageUrl || '',
          emoji: doc.emoji,
          staple: isStaple,
        };
      });

      INGREDIENTS.length = 0;
      INGREDIENTS.push(...normalized);
      populateIngredientsMap(INGREDIENTS);
      console.log(`[ingredients] Loaded ${normalized.length} ingredients from MongoDB.`);
      return INGREDIENTS;
    }
  } catch (err) {
    console.warn(`[ingredients] Failed to load ingredients from MongoDB:`, (err as Error).message);
  }

  return INGREDIENTS;
}

export async function loadRecipes(): Promise<CatalogRecipe[]> {
  const col = getRecipesCollection();
  if (!col) return RECIPES;

  try {
    const docs = await col.find({}).toArray();
    if (docs && docs.length > 0) {
      const normalized: CatalogRecipe[] = docs.map((doc: any) => {
        const recipeId = doc.slug || doc.id || String(doc._id);
        const coverImages = Array.isArray(doc.coverImages) ? doc.coverImages : [];
        const ingredients = (doc.ingredients || []).map((i: any) => {
          const slug = i.ingredientSlug || i.itemId;
          const ing = INGREDIENTS_BY_ID.get(slug);
          const img = i.image || i.imageUrl || ing?.image || '';
          return {
            ingredientSlug: slug,
            itemId: i.itemId || i.ingredientSlug || '',
            qtyBn: i.qtyBn || '',
            optional: Boolean(i.optional),
            image: img,
            imageUrl: img,
          };
        });
        return {
          _id: doc._id ? String(doc._id) : undefined,
          slug: doc.slug || recipeId,
          id: recipeId,
          nameBn: doc.nameBn,
          nameEn: doc.nameEn,
          emoji: doc.emoji,
          descriptionBn: doc.descriptionBn,
          cookTimeMin: Number(doc.cookTimeMin) || 30,
          servings: Number(doc.servings) || 2,
          difficulty: (['easy', 'medium', 'hard'].includes(doc.difficulty)
            ? doc.difficulty
            : 'medium') as 'easy' | 'medium' | 'hard',
          image: doc.image || coverImages[0],
          coverImages,
          ingredients,
          stepsBn: Array.isArray(doc.stepsBn) ? doc.stepsBn : [],
          tipsBn: doc.tipsBn,
          videoQuery: doc.videoQuery || `${doc.nameBn} রেসিপি`,
          nutrition: doc.nutrition,
        };
      });

      RECIPES.length = 0;
      RECIPES.push(...normalized);
      console.log(`[recipes] Loaded ${normalized.length} recipes from MongoDB.`);
      return RECIPES;
    }
  } catch (err) {
    console.warn(`[recipes] Failed to load recipes from MongoDB:`, (err as Error).message);
  }

  return RECIPES;
}
