# Patil (পাতিল)

> **Your Ingredients, Our Recipes**  
> *আপনার উপকরণ, রেসিপি পাতিলের।*

**Patil** is a modern, cross-platform mobile culinary assistant designed for Bangladeshi and Bengali kitchens. Simply select the ingredients currently available in your fridge or pantry, and Patil instantly suggests matching recipes with ingredient checklists, step-by-step preparation guides, cooking tips, and curated video links.

```
app/      Expo (SDK 58, Expo Router) mobile application
server/   Hono API: recipe catalog + matching engine + (optional) Gemini AI
```

---

## 📁 Project Architecture

```
fridge-recipe/
├── app/
│   ├── public/              # Static media, icons, and splash assets
│   └── src/
│       ├── app/             # Expo Router file-based screens and navigation
│       ├── components/      # Modular UI components (headers, cards, buttons, etc.)
│       ├── data/            # App data layer (locales, offline catalog & mock engine)
│       │   ├── locales/     # Bilingual dictionary (bn.json & en.json)
│       │   ├── catalog.json # Offline recipe catalog
│       │   └── mock.ts      # Offline ingredient and suggestion engine
│       ├── hooks/           # Custom React Query & UI hooks
│       ├── lib/             # API client, localization helpers, and TypeScript types
│       ├── store/           # Zustand state management (fridge items & favorites)
│       └── theme/           # React Native Unistyles 3 configuration & tokens
└── server/
    ├── src/
    │   ├── data/            # Master ingredient & recipe catalogs
    │   ├── match.ts         # Deterministic rule-based recipe matching engine
    │   ├── ai.ts            # Optional Gemini AI refinement & creative recipe ideas
    │   ├── app.ts           # Hono routes and middleware (rate limiting, caching)
    │   └── test.ts          # Test suite verifying schemas and matching accuracy
    └── scripts/
        └── export-mock.ts   # Syncs server catalog directly to app/src/data/catalog.json
```

---

## 🚀 Getting Started

### 1. Server Setup

The server provides recipe suggestions and optional AI-powered recommendations.

```bash
cd server
npm install

# Optional: configure Gemini API key (rule-based matching works without it)
cp .env.example .env

# Run local development server (http://localhost:8787)
npm run dev

# Run unit and schema tests
npm test
```

### 2. Mobile App Setup

The app uses **Bun** as its package manager and runs on iOS and Android via Expo. Because Unistyles 3 uses native nitro bindings, run it using a development build:

```bash
cd app
bun install

# Run on Android emulator or connected device
bun run android
# or: bunx expo run:android

# Or run on iOS simulator (macOS required)
bun run ios
# or: bunx expo run:ios

# Or start the Metro bundler
bun run start
```

---

## 💡 Key Features

- **Offline-First / Zero-Server Demo:** When `EXPO_PUBLIC_API_URL` is unset, the app runs entirely in offline demo mode using the bundled catalog at `app/src/data/catalog.json`.
- **Live Backend Connection:** Set `EXPO_PUBLIC_API_URL` in `app/.env` (see `app/.env.example`) to automatically switch to the live Hono backend.
- **Catalog Synchronization:** When you modify recipes or ingredients on the server, sync them to the mobile app's offline catalog with a single command:
  ```bash
  cd server && npm run export-mock
  ```
- **Bilingual Interface (i18n):** Complete native support for both **Bangla (বাংলা)** and **English**, switchable at any time from the profile screen.
- **Adaptive Dark / Light Theme:** Seamlessly follows your device's system appearance with a curated botanical green palette powered by Unistyles 3.

---

## ⚙️ How Recipe Matching Works

1. **Ingredient Discovery:** The app queries `GET /ingredients` to retrieve all selectable produce, proteins, and staples (pantry essentials like oil, salt, and basic spices are assumed present).
2. **Selection & Submission:** The user picks items currently in their fridge and submits them via `POST /suggest`.
3. **Rule-Based Matching:** The engine computes match percentages against the recipe catalog, prioritizing recipes you can cook immediately with zero or few missing items.
4. **AI Refinement (Optional):** If a Gemini API key is configured, the model re-ranks catalog candidates, provides concise Bangla reasons for recommendations, and suggests up to 2 creative dishes.
5. **Schema Validation:** Strict runtime validation via Zod ensures safe, guaranteed responses with automatic fallback to catalog results if AI output fails schema checks.

---

## 🧪 Testing & Validation

```bash
# Validate app TypeScript types and code style
cd app
bun run validate

# Run server test suite
cd server
npm test
npm run typecheck
```
