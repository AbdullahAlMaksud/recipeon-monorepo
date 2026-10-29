export type Ingredient = {
  id: string;
  name: string;
  emoji: string;
  category: "Vegetable" | "Protein" | "Pantry";
};

export const ingredients: Ingredient[] = [
  { id: "tomato", name: "Tomato", emoji: "🍅", category: "Vegetable" },
  { id: "onion", name: "Onion", emoji: "🧅", category: "Vegetable" },
  { id: "garlic", name: "Garlic", emoji: "🧄", category: "Pantry" },
  { id: "potato", name: "Potato", emoji: "🥔", category: "Vegetable" },
  { id: "carrot", name: "Carrot", emoji: "🥕", category: "Vegetable" },
  { id: "chicken", name: "Chicken", emoji: "🍗", category: "Protein" },
  { id: "egg", name: "Egg", emoji: "🥚", category: "Protein" },
  { id: "spinach", name: "Spinach", emoji: "🥬", category: "Vegetable" },
  { id: "rice", name: "Rice", emoji: "🍚", category: "Pantry" },
  { id: "bell-pepper", name: "Bell pepper", emoji: "🫑", category: "Vegetable" },
  { id: "cheese", name: "Cheese", emoji: "🧀", category: "Pantry" },
  { id: "mushroom", name: "Mushroom", emoji: "🍄", category: "Vegetable" },
];

export type Recipe = {
  id: string;
  name: string;
  image: string;
  time: string;
  level: string;
  ingredients: string[];
  category: string;
};

export const recipes: Recipe[] = [
  {
    id: "tomato-egg",
    name: "Tomato Egg Stir Fry",
    image: "/images/tomato-egg-stir-fry.jpg",
    time: "15 min",
    level: "Easy",
    ingredients: ["tomato", "egg", "onion", "garlic"],
    category: "Quick meals",
  },
  {
    id: "omelette",
    name: "Garden Veggie Omelette",
    image: "/images/vegetable-omelette.jpg",
    time: "20 min",
    level: "Easy",
    ingredients: ["egg", "spinach", "tomato", "cheese", "onion"],
    category: "Breakfast",
  },
  {
    id: "garlic-chicken",
    name: "Garlic Herb Chicken",
    image: "/images/garlic-chicken.jpg",
    time: "30 min",
    level: "Medium",
    ingredients: ["chicken", "garlic", "potato", "bell-pepper", "onion"],
    category: "Dinner",
  },
];
