# Recipeon — Your Ingredients, Recipeon's Recipes

An offline-first culinary assistant and intelligent recipe matching platform built for kitchens worldwide, featuring a cross-platform React Native mobile app with local SQLite sync, Next.js admin dashboard, public landing portal, backend sync services, and complete English and Bengali localization.

[![Bun](https://img.shields.io/badge/Bun-1.4+-f472b6?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh/)
[![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Husky](https://img.shields.io/badge/Husky-9+-green?style=for-the-badge&logo=git)](https://typicode.github.io/husky/)
[![Commitlint](https://img.shields.io/badge/Commitlint-Conventional-orange?style=for-the-badge)](https://commitlint.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

---

## Table of Contents

- [About](#about)
- [Monorepo Architecture](#monorepo-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Root Monorepo Scripts](#root-monorepo-scripts)
- [Git Hooks & Conventional Commits](#git-hooks--conventional-commits)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## About

**Recipeon (রেসিপিয়ন)** is an intelligent, offline-first recipe discovery system and kitchen management monorepo designed for home cooks and culinary enthusiasts. Users select the raw ingredients they currently have in their kitchen or refrigerator, and Recipeon computes available recipes, guides step-by-step cooking, shows detailed nutrition facts, and works 100% offline via SQLite synchronization.

The monorepo unites the cross-platform mobile client, an administrative portal for recipe and taxonomy curation, a public showcase portal, and high-performance backend sync services into a cohesive, production-grade workspace.

---

## Monorepo Architecture

```text
recipeon-monorepo/
├── mobile-app/          # Cross-platform Expo mobile app (iOS, Android, Web)
├── admin-portal/        # Next.js 16 + Tailwind CSS 4 admin dashboard
├── landing-portal/      # Next.js 16 public showcase & marketing portal
├── server/              # Backend sync & catalog API service (Hono / MongoDB)
├── assets/              # Centralized high-resolution recipe & ingredient imagery
├── .husky/              # Git hooks (pre-commit validation, commit-msg Commitlint)
├── commitlint.config.mjs# Conventional Commits rules configuration
├── package.json         # Root monorepo orchestrator and scripts
└── tsconfig.json        # Root TypeScript workspace settings
```

---

## Features

- **Smart Fridge & Ingredient Matching:** Select items from your kitchen pantry (vegetables, spices, protein, staples) and discover what you can cook immediately without extra grocery runs.
- **100% Offline-First SQLite Sync:** Mobile users can download the entire verified catalog once and browse, filter, search, and cook completely offline. Automatic background sync fetches incremental delta updates seamlessly.
- **Curated Admin Portal:** Comprehensive editorial interface for reviewing and publishing recipes, categorizing ingredients, uploading photography directly to GitHub, and promoting AI drafts with 1 click.
- **Automated Sync Changelog Engine:** Every CRUD operation on recipes or ingredients records atomic changelog entries to MongoDB `sync_changes`, driving delta replication for mobile devices.
- **Bilingual Interface:** Full localization in Bengali (বাংলা) and English across the mobile client, admin dashboard, and web properties.
- **Botanical Design Identity:** Tailored aesthetic featuring fresh sage, mint, and forest green accents with sleek dark and light mode adaptation.
- **Dynamic Typography:** Native support for diverse Bengali typography presets including Hind Siliguri, Anek Bangla, Baloo Da 2, and Noto Serif Bengali.

---

## Tech Stack

### Mobile App (`mobile-app/`)
- **Runtime & Framework:** Expo SDK 58 and React Native 0.88
- **Navigation:** Expo Router (file-based routing)
- **Local Database:** `expo-sqlite` with automated migrations and repository pattern
- **Styling:** `react-native-unistyles` 3 (runtime theming and responsive stylesheets)
- **State Management:** Zustand and TanStack React Query
- **Internationalization:** `i18next` and `react-i18next`
- **Package Manager:** Bun

### Admin Dashboard (`admin-portal/`)
- **Framework:** Next.js 16 (App Router with Turbopack)
- **Styling:** Tailwind CSS 4 with shadcn/ui design primitives
- **Database:** MongoDB native driver (Atlas connection pooling)
- **Icons:** Lucide React
- **Package Manager:** pnpm or Bun

### Landing Portal (`landing-portal/`)
- **Framework:** Next.js 16 with React 19
- **Styling:** Tailwind CSS 4 with clean neutral surfaces
- **Package Manager:** pnpm or Bun

### Backend Sync Service (`server/`)
- **Framework:** Hono on Node.js / Bun
- **Database:** MongoDB Atlas with changelog aggregation
- **AI Engine:** Google Gemini AI (optional prompt orchestration)
- **Test Suite:** Comprehensive 48-test suite covering V1 and V2 endpoints

### Monorepo Tooling
- **Package Manager:** Bun 1.4+
- **Git Hooks:** Husky 9
- **Commit Validation:** Commitlint with Conventional Commits

---

## Getting Started

### Prerequisites

- [Node.js 20.9 or later](https://nodejs.org/)
- [Bun 1.2 or later](https://bun.sh/) (`curl -fsSL https://bun.sh/install | bash`)
- [pnpm 10 or later](https://pnpm.io/installation) (`npm install -g pnpm`)

### Initial Monorepo Setup

```bash
# Clone the repository
git clone https://github.com/AbdullahAlMaksud/recipeon-monorepo.git
cd recipeon-monorepo

# Install root dependencies and initialize Husky git hooks
bun install
```

---

## Root Monorepo Scripts

The root `package.json` provides unified commands to orchestrate all packages without manually navigating directories:

| Command | Description |
|---|---|
| `bun run validate` | Runs lint, typecheck, and tests across all 4 packages (`mobile-app`, `server`, `admin-portal`, `landing-portal`). |
| `bun run validate:mobile` | Validates mobile app (`expo lint` and `tsc --noEmit`). |
| `bun run validate:server` | Validates backend server (`tsc --noEmit` and full 48-test suite). |
| `bun run validate:admin` | Runs ESLint on the admin portal. |
| `bun run validate:landing` | Runs TypeScript check and ESLint on the landing portal. |
| `bun run prebuild` | Runs `expo prebuild` for the mobile app. |
| `bun run prebuild:clean` | Recreates native Android and iOS folders cleanly (`expo prebuild --clean`). |
| `bun run mobile:android` | Builds and runs the mobile app on a connected Android device / emulator. |
| `bun run mobile:start` | Starts the Expo Metro bundler for the mobile client. |
| `bun run mobile:ios` | Launches the mobile app on the iOS simulator (macOS required). |
| `bun run server:dev` | Starts the backend Hono API server in development mode. |
| `bun run admin:dev` | Starts the Next.js admin portal. |
| `bun run landing:dev` | Starts the Next.js landing portal. |

---

## Git Hooks & Conventional Commits

This repository enforces high code quality and clean git history using **Husky** and **Commitlint**:

### 1. Pre-Commit Hook (`.husky/pre-commit`)
Before any commit is recorded, the pre-commit hook detects staged files and runs validation only on the affected subprojects:
- Changing files in `mobile-app/` triggers `bun run validate:mobile`.
- Changing files in `server/` triggers `bun run validate:server`.
- Changing files in `admin-portal/` triggers `bun run validate:admin`.
- Changing files in `landing-portal/` triggers `bun run validate:landing`.

### 2. Commit Message Validation (`.husky/commit-msg`)
Commit messages must follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```text
<type>(<scope>): <subject>
```

**Allowed Types:**
- `feat` : A new feature
- `fix` : A bug fix
- `docs` : Documentation changes
- `style` : Formatting, missing semicolons, etc.
- `refactor` : Code change that neither fixes a bug nor adds a feature
- `perf` : Performance improvements
- `test` : Adding or updating tests
- `build` : Changes to build system or dependencies
- `ci` : CI/CD configuration
- `chore` : Miscellaneous repository tasks
- `revert` : Reverting a previous commit

**Examples:**
```bash
git commit -m "feat(mobile): add controllable vector app logo component"
git commit -m "fix(server): resolve race condition in bootstrap delta cursor"
git commit -m "docs(root): update monorepo readme with bun commands"
```

---

## Environment Configuration

Reference files exist in each subpackage:

- **Admin Portal:** `admin-portal/.env.example` -> `admin-portal/.env.local`
- **Mobile App:** `mobile-app/.env.example` -> `mobile-app/.env.local`
- **Server:** `server/.env.example` -> `server/.env`

Never commit private credentials, MongoDB connection strings, or GitHub API keys to public repositories.

---

## Contributing

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature
   ```
3. Ensure all tests and validations pass:
   ```bash
   bun run validate
   ```
4. Commit your changes following Conventional Commits:
   ```bash
   git commit -m "feat(scope): describe your feature"
   ```
5. Push the branch:
   ```bash
   git push origin feature/your-feature
   ```
6. Open a Pull Request.

---

## License

Distributed under the MIT License. See [LICENSE](./LICENSE) for details.

---

## Contact

**Abdullah Al Maksud**  
Email: [maksud.workspace@gmail.com](mailto:maksud.workspace@gmail.com)  
Website: [abdullahalmaksud.com](https://abdullahalmaksud.com)  
LinkedIn: [@AbdullahAlMaksud](https://linkedin.com/in/AbdullahAlMaksud)  
GitHub: [@AbdullahAlMaksud](https://github.com/AbdullahAlMaksud)
