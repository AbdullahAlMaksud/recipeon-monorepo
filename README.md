# Recipeon — Your Ingredients, Recipeon's Recipes

An offline-first culinary assistant and intelligent recipe matching platform built for kitchens worldwide, featuring a React Native mobile app with local SQLite sync, Next.js admin dashboard, backend sync services, and complete English & Bengali localization.

[![pnpm](https://img.shields.io/badge/pnpm-12+-4a4a55?style=for-the-badge&logo=pnpm&logoColor=f69220)](https://pnpm.io/)
[![Bun](https://img.shields.io/badge/Bun-1.3+-f472b6?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh/)
[![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

---

## Table of Contents

- [About](#about)
- [Monorepo Architecture](#monorepo-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## About

**Recipeon (রেসিপিয়ন)** is an intelligent, offline-first recipe discovery system and kitchen management monorepo designed for home cooks and culinary enthusiasts. Users select the raw ingredients they currently have in their kitchen or refrigerator, and Recipeon computes available recipes, guides step-by-step cooking, shows detailed nutrition facts, and works 100% offline via SQLite synchronization.

The monorepo unites the cross-platform mobile client, an administrative portal for recipe and taxonomy curation, a public landing portal, and high-performance backend sync services into a cohesive, production-grade workspace.

## Monorepo Architecture

```text
recipeon-monorepo/
├── mobile-app/          # Cross-platform Expo mobile app (iOS, Android, Web)
├── admin-portal/        # Next.js 16 + Tailwind CSS 4 admin dashboard
├── landing-portal/      # Next.js public showcase & marketing portal
├── server/              # Backend sync & catalog API service (Hono / MongoDB)
└── assets/              # Centralized high-resolution recipe & ingredient imagery
```

## Features

- **Smart Fridge & Ingredient Matching:** Select items from your kitchen pantry (vegetables, spices, protein, staples) and discover what you can cook immediately without extra grocery runs.
- **100% Offline-First SQLite Sync:** Mobile users can download the entire verified catalog once and browse, filter, search, and cook completely offline. Automatic 24-hour delta sync fetches updates seamlessly in the background.
- **Curated Admin Portal:** Comprehensive editorial interface for reviewing and publishing recipes, categorizing ingredients, and promoting community and AI drafts with 1 click.
- **Automated Sync Changelog Engine:** Every CRUD operation on recipes or ingredients records atomic changelog entries to MongoDB `sync_changes`, driving delta replication for mobile devices.
- **Bilingual Interface:** Full localization in Bengali (বাংলা) and English across the mobile client, admin dashboard, and web properties.
- **Botanical Design Identity:** Tailored aesthetic featuring fresh sage, mint, and forest green accents with sleek dark and light mode adaptation.

### Mobile Client (`mobile-app/`)

- Cross-platform support for iOS, Android, and Web using Expo SDK 58 and Expo Router.
- Local SQLite database powered by `expo-sqlite` and repository abstraction layer.
- First-run animated welcome and bootstrap sync screen with live progress telemetry.
- Dynamic theme and typography switcher supporting customizable Bengali fonts (Hind Siliguri, Anek Bangla, Baloo Da 2, Noto Serif Bengali).
- Non-intrusive modal dialogs for settings, language selection, cooking timers, and ratings.

### Admin Dashboard (`admin-portal/`)

- White-first dashboard interface built with shadcn/ui component primitives.
- Comprehensive recipe editor with step-by-step directions, ingredients, prep/cook times, and video links.
- Direct GitHub API image uploader writing photo assets to the repository with instant live previews.
- Dedicated AI Recipe Lab for reviewing AI-suggested recipe drafts before publishing.

### Backend & Sync Service (`server/`)

- Lightweight and high-performance Hono API server.
- MongoDB Atlas connection pooling and cursor-based incremental sync endpoints (`/api/sync/changes`).
- Initial catalog bootstrap snapshot distribution for rapid first-time mobile launch.

## Tech Stack

### Mobile App
- **Runtime & Framework:** [Expo SDK 58](https://expo.dev/) and [React Native 0.88](https://reactnative.dev/)
- **Navigation:** [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)
- **Local Database:** [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- **Styling:** [react-native-unistyles 3](https://reactnativeunistyles.vercel.app/)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand) and [@tanstack/react-query](https://tanstack.com/query/latest)
- **Internationalization:** [i18next](https://www.i18next.com/) & [react-i18next](https://react.i18next.com/)
- **Package Manager:** [Bun](https://bun.sh/)

### Admin Portal
- **Framework:** [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
- **Database Driver:** [MongoDB](https://www.mongodb.com/) native Node.js driver
- **Icons:** [Lucide React](https://lucide.dev/)
- **Package Manager:** [pnpm](https://pnpm.io/)

### Backend Server
- **Framework:** [Hono](https://hono.dev/)
- **Database:** MongoDB Atlas
- **Language:** TypeScript

---

## Getting Started

### Prerequisites

Ensure you have the required runtimes and tools installed on your development machine:

- [Node.js 20.9 or later](https://nodejs.org/)
- [pnpm 10 or later](https://pnpm.io/installation) (`npm install -g pnpm`)
- [Bun 1.2 or later](https://bun.sh/) (`curl -fsSL https://bun.sh/install | bash`)

---

### Installation & Running

#### 1. Mobile App (`mobile-app/`)

```bash
cd mobile-app

# Install dependencies using Bun
bun install

# Verify TypeScript types
bun run typecheck

# Start Expo dev server
bun run start
```

Press `a` for Android Emulator, `i` for iOS Simulator, or scan the QR code using the Expo Go application.

#### 2. Admin Portal (`admin-portal/`)

```bash
cd admin-portal

# Install dependencies using pnpm
pnpm install

# Configure environment variables
cp .env.example .env.local

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

#### 3. Backend Server (`server/`)

```bash
cd server

# Install dependencies
pnpm install # or bun install

# Start backend API
pnpm dev
```

The API service runs on [http://localhost:8787](http://localhost:8787).

---

### Environment Variables

Each workspace package contains a `.env.example` file documenting required settings.

#### Admin Portal (`admin-portal/.env.local`)
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/
MONGODB_DB=recipeon
NEXT_PUBLIC_SERVER_URL=http://localhost:8787
GITHUB_TOKEN=ghp_yourToken
GITHUB_REPO_OWNER=AbdullahAlMaksud
GITHUB_REPO_NAME=recipeon-monorepo
GITHUB_BRANCH=main
NEXT_PUBLIC_IMAGE_BASE_URL=https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main/assets/
```

#### Mobile App (`mobile-app/.env.local`)
```env
EXPO_PUBLIC_API_URL=http://localhost:8787
EXPO_PUBLIC_IMAGE_BASE_URL=https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main/assets/
```

Never commit private credentials or real `.env.local` files to public version control.

---

### Available Scripts

| Workspace | Command | Description |
|---|---|---|
| `mobile-app` | `bun run start` | Start Expo Metro bundler. |
| `mobile-app` | `bun run typecheck` | Run TypeScript validation (`tsc --noEmit`). |
| `mobile-app` | `bun run android` | Launch on Android device / emulator. |
| `mobile-app` | `bun run ios` | Launch on iOS simulator. |
| `admin-portal` | `pnpm dev` | Start Admin Portal with Turbopack. |
| `admin-portal` | `pnpm build` | Compile optimized production build. |
| `admin-portal` | `pnpm lint` | Run ESLint checks. |
| `server` | `pnpm dev` | Start Hono sync API server. |

---

## Contributing

Contributions to Recipeon are warmly welcomed.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes:

   ```bash
   git commit -m "Add your feature"
   ```

4. Push the branch:

   ```bash
   git push origin feature/your-feature
   ```

5. Open a pull request.

For larger changes, please open an issue first to discuss the proposed improvements.

## License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for details.

## Contact

**Abdullah Al Maksud**

Email: [maksud.workspace@gmail.com](mailto:maksud.workspace@gmail.com)

Website: [abdullahalmaksud.com](https://abdullahalmaksud.com)

LinkedIn: [@AbdullahAlMaksud](https://linkedin.com/in/AbdullahAlMaksud)

GitHub: [@AbdullahAlMaksud](https://github.com/AbdullahAlMaksud)
