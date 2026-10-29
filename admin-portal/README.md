# Recipeon Admin Portal — Real-time Recipe & Catalog Management

A modern, full-featured web dashboard for managing recipes, ingredients, AI recipe verification, and offline sync changes for the Recipeon ecosystem, featuring English & Bengali localization, shadcn/ui design, and direct MongoDB Atlas integration.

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

- **Recipe Catalog Management:** Full CRUD capabilities for recipes with rich instructions, ingredients breakdown, prep & cook times, difficulties, video links, and multi-image galleries.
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

- **Package Manager:** [pnpm](https://pnpm.io/)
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
- [pnpm 10 or later](https://pnpm.io/installation)

Install pnpm globally if needed:

```bash
npm install -g pnpm
```

### Installation

**1. Clone the repository and enter the directory**

```bash
git clone https://github.com/AbdullahAlMaksud/recipeon-monorepo.git
cd recipeon-monorepo/admin-portal
```

**2. Install dependencies**

```bash
pnpm install
```

**3. Configure environment variables**

Create a `.env.local` file in the `admin-portal` directory and configure the required settings:

```bash
cp .env.example .env.local
```

See [Environment Variables](#environment-variables) for details.

**4. Start the development server**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Recipeon Admin Portal uses environment variables to connect to MongoDB and external image repositories.

Create `.env.local` inside `admin-portal/`:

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

Never commit your real `.env.local` file or expose private access tokens.

### Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server with Turbopack. |
| `pnpm build` | Create an optimized production build. |
| `pnpm start` | Run the compiled production server. |
| `pnpm lint` | Run ESLint checks across all routes and components. |

### Project Structure

```text
.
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
├── pnpm-lock.yaml            # pnpm lockfile
└── README.md
```

### Deployment

The admin portal can be deployed seamlessly to [Vercel](https://vercel.com/) or any container/server hosting platform supporting Node.js.

Ensure that the environment variables (`MONGODB_URI`, `MONGODB_DB`, etc.) are configured in your hosting platform dashboard before deploying.

To build and run the production application:

```bash
pnpm build
pnpm start
```

For platform-specific instructions, consult the [Next.js deployment documentation](https://nextjs.org/docs/app/getting-started/deploying).

## Contributing

Contributions are welcome.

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

Distributed under the MIT License. See [`LICENSE`](../LICENSE) for details.

## Contact

**Abdullah Al Maksud**

Email: [maksud.workspace@gmail.com](mailto:maksud.workspace@gmail.com)

Website: [abdullahalmaksud.com](https://abdullahalmaksud.com)

LinkedIn: [@AbdullahAlMaksud](https://linkedin.com/in/AbdullahAlMaksud)

GitHub: [@AbdullahAlMaksud](https://github.com/AbdullahAlMaksud)
