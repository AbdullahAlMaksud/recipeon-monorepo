# Recipeon Admin Portal — Real-time Recipe & Catalog Management

A modern, full-featured web dashboard for managing recipes, ingredients, AI recipe verification, and offline sync changes for the Recipeon ecosystem, featuring English and Bengali localization, shadcn/ui design, and direct MongoDB Atlas integration.

[![pnpm](https://img.shields.io/badge/pnpm-12+-4a4a55?style=for-the-badge&logo=pnpm&logoColor=f69220)](https://pnpm.io/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

---

## Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## About

Recipeon Admin Portal is the central management dashboard for the Recipeon recipe discovery platform. Built with Next.js (App Router), React 19, and Tailwind CSS 4, it empowers culinary editors and administrators to curate recipes, manage ingredient taxonomies, verify AI-generated recipe drafts, and supervise automated offline synchronization pipelines for mobile clients.

With a clean white-first dashboard interface inspired by shadcn/ui, responsive navigation, instant search and filtering, and bilingual language support (English and Bengali), the portal offers a seamless and responsive editing workflow.

## Features

- **Recipe Catalog Management:** Full CRUD capabilities for recipes with rich instructions, ingredients breakdown, prep and cook times, difficulties, video links, and multi-image galleries.
- **AI Recipe Verification Lab:** Review community- and AI-generated drafts, inspect ingredient ratios and cooking instructions, and promote recipes to the verified catalog with 1-click publishing.
- **Ingredient Taxonomy & Staples:** Manage ingredients catalog with Bengali and English names, categories (Vegetables, Protein, Spices, Dairy, etc.), image keys, and staple ingredient flags.
- **Automated Mobile Sync Triggers:** Every addition, update, or deletion automatically dispatches changelog entries to MongoDB `sync_changes`, enabling real-time delta sync for offline mobile SQLite databases.
- **Direct GitHub Image Upload:** Integrated image uploader that writes recipe and ingredient photography directly to the GitHub repository storage with instant live preview.
- **Bilingual Interface (i18n):** Seamless toggle between English and Bengali interfaces using `i18next` and `react-i18next`, with preferences remembered across browser sessions.
- **Frictionless Local Execution:** Zero-friction access configured for local development and administrative operations without tedious login barriers.

### Recipe Operations & AI Review

- Filter recipes by status (All, AI Generated, Verified, Manual, Pending).
- Real-time search across recipe names, ingredient lists, and tags.
- 1-click verification status toggles with immediate database synchronization.
- Modal-based recipe editor with step-by-step cooking instructions and nutrition breakdowns.

### Ingredients & Taxonomy

- Categorized views for vegetables, spices, proteins, grains, and oils.
- Staple ingredient flag management for smart fridge matching algorithms.
- Unified search supporting both Bengali and English terminology.

### Sync & Cloud Integration

- Direct MongoDB Atlas connection with connection pooling and live telemetry.
- Dynamic image proxy route (`/api/image/[...path]`) with local fallback and remote streaming.
- Atomic sync changelog generator for mobile delta hydration.

## Tech Stack

- **Package Manager:** [pnpm](https://pnpm.io/) or [Bun](https://bun.sh/)
- **Framework:** [Next.js 16](https://nextjs.org/) — App Router with Turbopack
- **Language:** [TypeScript](https://www.typescriptlang.org/) and React 19
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/) with shadcn/ui component architecture
- **Database:** [MongoDB](https://www.mongodb.com/) native Node.js driver (Atlas & local)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Internationalization:** [i18next](https://www.i18next.com/) and [react-i18next](https://react.i18next.com/)

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js 20.9 or later](https://nodejs.org/)
- [pnpm 10 or later](https://pnpm.io/installation) or [Bun](https://bun.sh/)

### Installation

1. Enter the admin portal directory:

   ```bash
   cd admin-portal
   ```

2. Install dependencies:

   ```bash
   pnpm install
   # or: bun install
   ```

3. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

4. Start development server:

   ```bash
   pnpm dev
   # or from monorepo root: bun run admin:dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Configure `.env.local` inside `admin-portal/`:

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/
MONGODB_DB=recipeon

# Backend Server URL (Optional)
NEXT_PUBLIC_SERVER_URL=http://localhost:8787

# Image Storage & GitHub API (Optional for image upload)
GITHUB_TOKEN=ghp_yourPersonalAccessToken
GITHUB_REPO_OWNER=AbdullahAlMaksud
GITHUB_REPO_NAME=recipeon-monorepo
GITHUB_BRANCH=main
NEXT_PUBLIC_IMAGE_BASE_URL=https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main/assets/
```

### Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` / `bun dev` | Start development server with Turbopack. |
| `pnpm build` / `bun run build` | Create an optimized production build. |
| `pnpm start` / `bun start` | Run compiled production server. |
| `pnpm lint` / `bun run lint` | Run ESLint checks across all routes and components. |

### Project Structure

```text
admin-portal/
├── src/
│   ├── app/                  # Next.js App Router pages and API routes
│   │   ├── api/              # Backend API handlers (recipes, ingredients, ai-recipes, sync, upload)
│   │   ├── globals.css       # Core Tailwind CSS & design tokens
│   │   ├── layout.tsx        # Root layout with i18n & font configuration
│   │   └── page.tsx          # Main dashboard interface
│   ├── components/           # Dashboard tabs, modals, and navigation
│   │   ├── ui/               # shadcn-inspired primitives (Button, Card, Input, Badge)
│   │   ├── Navbar.tsx        # Responsive desktop sidebar & mobile navigation
│   │   ├── RecipesTab.tsx    # Recipe management catalog
│   │   ├── IngredientsTab.tsx# Ingredient catalog & staple filters
│   │   └── AiRecipesTab.tsx  # AI verification and promotion lab
│   └── lib/                  # MongoDB client, i18n dictionary, and utilities
├── public/                   # Static assets and favicons
├── .env.example              # Environment variable reference
├── components.json           # shadcn/ui configuration
└── package.json              # Project dependencies and scripts
```

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`.
2. Commit your changes: `git commit -m "feat(admin): add feature"`.
3. Push to your branch and open a Pull Request.

## License

Distributed under the MIT License. See [LICENSE](../LICENSE) for details.

## Contact

**Abdullah Al Maksud**  
Email: [maksud.workspace@gmail.com](mailto:maksud.workspace@gmail.com)  
Website: [abdullahalmaksud.com](https://abdullahalmaksud.com)  
LinkedIn: [@AbdullahAlMaksud](https://linkedin.com/in/AbdullahAlMaksud)  
GitHub: [@AbdullahAlMaksud](https://github.com/AbdullahAlMaksud)
