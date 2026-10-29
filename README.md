# Recipeon (রেসিপিয়ন)

> **Your Ingredients, Recipeon's Recipes**  
> *আপনার উপকরণ, রেসিপি রেসিপিয়নের।*

**Recipeon** is a modern, offline-first culinary assistant designed for Bengali kitchens worldwide. Simply select the ingredients available in your kitchen or fridge, and Recipeon instantly matches recipes, computes nutritional breakdowns, guides step-by-step cooking, and operates 100% offline via local SQLite synchronization.

---

## 📁 Monorepo Structure

```
recipeon-monorepo/
├── mobile-app/      # React Native (Expo SDK 58, Expo Router, Unistyles 3, SQLite)
├── admin-portal/    # Next.js 16 + Tailwind CSS Admin Dashboard (MongoDB, Cloud Upload)
├── landing-portal/  # Next.js Public Landing & Web Showcase
├── server/          # Backend Hono API (V2 sync, MongoDB, catalog engine)
└── assets/          # Centralized repository media (recipes & ingredient imagery)
```

---

## 🚀 Packages & Getting Started

### 1. Mobile App (`mobile-app/`)
Cross-platform iOS and Android mobile app with local SQLite offline-first database, automatic 24-hour sync, and botanical green design system.
```bash
cd mobile-app
bun install
bun run typecheck
bun run start
```

### 2. Admin Portal (`admin-portal/`)
Dashboard for adding/editing recipes, ingredient curation, nutritional values, image uploads to GitHub Assets proxy, and 1-click AI recipe promotion.
```bash
cd admin-portal
npm install
npm run dev
```

### 3. Landing Portal (`landing-portal/`)
Modern Next.js web portal showcasing app features, interactive recipe preview, download links, and bilingual landing page.

### 4. Server (`server/`)
Hono API service providing incremental sync cursors, bootstrap dumps, and recipe search algorithms.
```bash
cd server
npm install
npm run dev
```

---

## 💡 Core Pillars of Recipeon

- **Smart Ingredient Matching**: Select what you have at home to find cookable meals instantly.
- **100% Offline-First (SQLite)**: Sync once, and the entire app functions without an internet connection.
- **Botanical Green Palette**: Clean, fresh, mint-and-sage visual identity across dark and light modes.
- **Bilingual Interface**: Seamlessly switch between Bangla (বাংলা) and English.
