# Recipeon — Turn what you have into something delicious

A clean, responsive landing showcase and public web portal for Recipeon, an ingredient-first recipe matching platform. Visitors can explore an interactive sample ingredient selector, preview matching recipe ideas, and reach the application download section.

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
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

Recipeon helps people start with the ingredients already in their kitchen instead of starting with a complex recipe. This landing portal uses a neutral shadcn-inspired design system, soft off-white surfaces, charcoal typography, subtle sage accents, local food photography, and an interactive demo.

## Features

- Responsive single-page layout with sticky navigation and smooth anchor links.
- Interactive ingredient search, selection, removal, clear-all, and sample recipe matching.
- Reusable header, footer, hero, feature sections, buttons, and card components.
- Locally served imagery under `public/images` with zero remote image dependency.
- Accessible button states, input labels, focus rings, semantic sections, and reduced-motion support.
- SEO metadata, Open Graph preview tags, and local SVG favicon.
- App Store and Google Play badge-style CTAs pointing to the download section.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) — App Router with Turbopack
- **UI:** [React 19](https://react.dev/) — interactive ingredient picker and responsive layouts
- **Language:** [TypeScript](https://www.typescriptlang.org/) — strict type validation
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/) — modern CSS-based styling
- **Components:** [shadcn/ui](https://ui.shadcn.com/) conventions — accessible primitives and clean variables
- **Icons:** [Lucide React](https://lucide.dev/) — consistent iconography
- **Class Utilities:** [clsx](https://github.com/lukeed/clsx), [tailwind-merge](https://github.com/dcastil/tailwind-merge), [class-variance-authority](https://cva.style/)

---

## Getting Started

### Prerequisites

- Node.js 20.9 or later (or Bun 1.2 or later)
- pnpm 10 or later (or Bun)

### Install and Run

```bash
cd landing-portal

# Install dependencies
pnpm install
# or: bun install

# Start development server
pnpm dev
# or from monorepo root: bun run landing:dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Checks

```bash
# Type check
pnpm typecheck
# or: bun run typecheck

# Lint check
pnpm lint
# or: bun run lint

# Build production bundle
pnpm build
# or: bun run build
```

---

## Contributing

1. Keep UI sections in `src/components/sections` and shared layouts in `src/components/layout`.
2. Add reusable primitives under `src/components/ui`.
3. Put demo data in `src/lib/data/landing.ts` rather than hardcoding in view components.
4. Run typecheck and lint before submitting a pull request.

## License

Distributed under the MIT License. See [LICENSE](../LICENSE) for details.

## Contact

**Abdullah Al Maksud**  
Email: [maksud.workspace@gmail.com](mailto:maksud.workspace@gmail.com)  
Website: [abdullahalmaksud.com](https://abdullahalmaksud.com)  
LinkedIn: [@AbdullahAlMaksud](https://linkedin.com/in/AbdullahAlMaksud)  
GitHub: [@AbdullahAlMaksud](https://github.com/AbdullahAlMaksud)
