# Patil (পাতিল) — Mobile App

> **Your Ingredients, Our Recipes**  
> *আপনার উপকরণ, রেসিপি পাতিলের।*

Client codebase for the **Patil** mobile app, built with Expo SDK 58, Expo Router, and React Native Unistyles 3.

---

## 📱 Features

- 🍳 **Smart Ingredient Selector:** Clean, category-based selector to quickly tag produce, leafy greens, fish, meat, eggs, and grains in your kitchen.
- 💡 **Instant Recipe Matches:** Calculates match percentages and highlights missing items so you know what can be cooked immediately.
- 📖 **Comprehensive Recipe Details:** Step-by-step instructions in natural Bengali, exact measurements, and chef tips.
- 🎥 **Integrated Video Guides:** One-tap access to YouTube tutorials matching the dish.
- 🌐 **Bilingual Support (English & Bangla):** Seamless in-app language switcher powered by `react-i18next`.
- 🌗 **Adaptive Appearance:** Automatic light and dark themes honoring system preferences with fine-tuned botanical color tokens.
- 💾 **Offline Demo Mode:** Functions fully offline using a bundled mock catalog when no server is connected.

---

## 📂 Project Structure

```
app/
├── public/                  # App images, icons, and splash assets
└── src/
    ├── app/                 # Expo Router file-based routes
    │   ├── (tabs)/          # Bottom tab navigation (Home, Favorites, History, Profile)
    │   ├── recipe/[id].tsx  # Detailed recipe view
    │   └── results.tsx      # Recipe match results screen
    ├── components/          # Reusable UI components (buttons, cards, chips, headers)
    ├── data/                # Data layer (locales, bundled catalog, offline mock engine)
    │   ├── locales/         # i18n JSON files (bn.json & en.json)
    │   ├── catalog.json     # Offline recipe catalog
    │   └── mock.ts          # Offline fallback matching logic
    ├── hooks/               # React Query data hooks
    ├── lib/                 # Formatting utilities, API client, and TypeScript types
    ├── store/               # Zustand stores (fridge inventory & bookmarked recipes)
    └── theme/               # Unistyles 3 theme tokens, typography, and styling config
```

---

## 🛠️ Development Setup

### 1. Install Dependencies

Patil uses **Bun** as its package manager.

```bash
bun install
```

### 2. Environment Variables (Optional)

To connect to a live backend, create a `.env` file:

```bash
cp .env.example .env
```

Configure `EXPO_PUBLIC_API_URL`:
- **Android Emulator:** `http://10.0.2.2:8787`
- **iOS Simulator:** `http://localhost:8787`
- **Physical Device:** `http://<YOUR_COMPUTER_LAN_IP>:8787`
- *Leaving it unset runs the app in offline demo mode.*

### 3. Run the App

Unistyles 3 requires native bindings, so running via development build is recommended:

```bash
# Run on Android
bun run android
# or: bunx expo run:android

# Run on iOS (macOS required)
bun run ios
# or: bunx expo run:ios

# Start Metro bundler
bun run start
# or: bunx expo start
```

### 4. Code Quality & Verification

```bash
# TypeScript check
bun run typecheck

# ESLint check
bun run lint

# Combined validation (lint & typecheck)
bun run validate
```
