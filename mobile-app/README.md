# Recipeon (রেসিপিয়ন) — Mobile App

> **Your Ingredients, Recipeon's Recipes**  
> *আপনার উপকরণ, রেসিপি রেসিপিয়নের।*

Cross-platform mobile client for the **Recipeon** smart recipe matching and kitchen management platform, built with Expo SDK 58, Expo Router, SQLite local database, and React Native Unistyles 3.

---

## Features

- **Smart Ingredient Selector:** Clean, category-based selector to quickly choose produce, vegetables, fish, meat, eggs, spices, and grains available in your kitchen.
- **Instant Recipe Matching:** Offline matching engine computes match percentages and highlights missing items so you immediately know what dishes you can cook.
- **100% Offline-First SQLite Sync:** Stores the complete verified recipe catalog in local SQLite. On launch, automatically synchronizes delta changes from the server in the background.
- **Step-by-Step Cooking Instructions:** Detailed cooking steps, accurate ingredient proportions, prep/cook times, difficulty levels, and chef guidance.
- **Integrated Video Tutorials:** One-tap access to relevant culinary video guides for visual step-by-step assistance.
- **Bilingual Support (English & Bengali):** Seamless in-app language switching between Bengali and English powered by `react-i18next`.
- **Dynamic Bengali Typography:** Custom font picker with native support for Hind Siliguri, Anek Bangla, Baloo Da 2, and Noto Serif Bengali.
- **Botanical Adaptive Appearance:** Automatic light and dark theme switching honoring system settings with fresh mint, sage, and forest green design tokens.
- **Customizable Vector Brand Assets:** SVG-based `AppLogo` component supporting dynamic sizing, color overrides, and brand gradients.

---

## Project Structure

```text
mobile-app/
├── android/                 # Native Android build project (Gradle, Kotlin)
├── ios/                     # Native iOS build project (CocoaPods, Swift)
├── public/                  # App images, branding icons, and font assets
│   ├── images/
│   │   ├── app-icon/        # Adaptive icons, monochrome icons, and splash icons
│   │   ├── fallback/        # Offline fallback recipe and ingredient imagery
│   │   └── header-produce.jpg
│   └── fonts/               # Bundled Bengali and display fonts
├── src/
│   ├── app/                 # Expo Router file-based route definitions
│   │   ├── (tabs)/          # Bottom tab navigation (Home, Favorites, History, Profile)
│   │   ├── recipe/[id].tsx  # Detailed recipe screen
│   │   ├── results.tsx      # Matching results screen
│   │   └── _layout.tsx      # Root application layout and splash screen orchestrator
│   ├── components/          # Reusable UI components (buttons, chips, cards, modals)
│   │   ├── icons/           # Custom SVG icons and scalable AppLogo component
│   │   ├── modal/           # Appearance, font selection, and confirmation modals
│   │   └── shared/          # Typography and layout building blocks
│   ├── db/                  # SQLite database layer, schema migrations, and repositories
│   ├── hooks/               # React Query and device state hooks
│   ├── lib/                 # Formatting utilities, API client, and i18n configurations
│   ├── locales/             # Localization JSON dictionaries (bn.json, en.json)
│   ├── screens/             # Modular screen view components and styles
│   ├── services/            # Background synchronization and network health services
│   ├── store/               # Zustand state stores (fridge inventory, settings, profile)
│   └── theme/               # Unistyles 3 botanical theme tokens and typography
├── app.json                 # Expo SDK 58 application manifest and native configurations
├── package.json             # Mobile app dependencies and scripts
└── tsconfig.json            # TypeScript configuration
```

---

## Development Setup

### 1. Install Dependencies

Recipeon Mobile uses **Bun** as its package manager:

```bash
bun install
```

### 2. Environment Variables

Create a `.env.local` file inside `mobile-app/`:

```env
EXPO_PUBLIC_API_URL=http://localhost:8787
EXPO_PUBLIC_IMAGE_BASE_URL=https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main/assets/
```

- **Android Emulator:** If testing locally with a local backend server, you can use `http://10.0.2.2:8787`.
- **Physical Device:** Use your workstation's LAN IP address, e.g., `http://192.168.1.X:8787`.
- When offline or disconnected, the app seamlessly runs using its local SQLite database and fallback catalog.

### 3. Native Prebuild

To generate or update the native Android and iOS folders with configured icons and splash screens:

```bash
# Standard prebuild
bun run prebuild

# Clean prebuild (recreates native directories cleanly)
bun run prebuild:clean
```

### 4. Running the App

```bash
# Launch on connected Android device or emulator
bun run android

# Launch on iOS simulator (macOS required)
bun run ios

# Start Expo Metro bundler
bun run start
```

### 5. Quality & Verification

```bash
# TypeScript verification
bun run typecheck

# ESLint validation
bun run lint

# Combined lint and typecheck
bun run validate
```

---

## License

Distributed under the MIT License. See [LICENSE](../LICENSE) for details.
