# Recipeon — Turn what you have into something delicious

**Short Description:** A clean, responsive landing page for Recipeon, an ingredient-first recipe app. Visitors can explore a sample ingredient selector, preview matched recipe ideas, and reach the download section.

**Technology Badges:** Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui conventions · Lucide React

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

Recipeon helps people start with the ingredients already in their kitchen instead of starting with a recipe. This landing page uses a neutral shadcn-inspired design system, soft off-white surfaces, charcoal typography, subtle sage accents, local food imagery, and an interactive demo.

## Features

- Responsive single-page layout with sticky navigation and anchor links.
- Ingredient search, selection, removal, clear-all, and sample recipe matching.
- Reusable header, footer, section, button, and card components.
- Locally served imagery under `public/images` — no remote image dependency.
- Accessible button states, input labels, focus rings, semantic sections, and reduced-motion support.
- SEO metadata, Open Graph information, and a local SVG favicon.
- App Store and Google Play badge-style CTAs currently point to the download section. Replace those anchors with real store URLs when the app listings are ready.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) — App Router and production-ready React framework.
- **UI:** [React](https://react.dev/) — component-driven interface and the interactive ingredient picker.
- **Language:** [TypeScript](https://www.typescriptlang.org/) — strict typing for components and demo data.
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) v4 — utility framework configured through PostCSS; the page's detailed presentation uses a shared CSS token layer.
- **Components:** [shadcn/ui](https://ui.shadcn.com/) conventions — neutral CSS variables, reusable Button/Card primitives, and `components.json` configuration.
- **Icons:** [Lucide React](https://lucide.dev/) — consistent line iconography.
- **Class utilities:** [clsx](https://github.com/lukeed/clsx), [tailwind-merge](https://github.com/dcastil/tailwind-merge), and [class-variance-authority](https://cva.style/) — typed variant composition and class handling.

## Getting Started

### Prerequisites

- Node.js compatible with Next.js 16 (Node.js 20.9 or newer; use a current LTS release).
- pnpm installed and working.
- Network access to the npm registry for first-time package installation.

### Install and run

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

### Quality checks

```bash
pnpm typecheck
pnpm lint
pnpm build
```

### shadcn CLI preset

The intended scaffold command from the project brief is:

```bash
pnpm dlx shadcn@latest init --preset b0 --template next
```

The generation environment used for this handoff could not connect to `registry.npmjs.org`, so the CLI itself could not be downloaded or executed here. The repository includes an App Router structure, `components.json`, a Tailwind v4 PostCSS setup, and reusable shadcn-style primitives. Run the command in a network-enabled terminal if you need to regenerate the preset-specific configuration; review the diff first because `init` can update files.

## Contributing

1. Keep UI sections in `src/components/sections` and shared layout in `src/components/layout`.
2. Add reusable primitives under `src/components/ui`.
3. Put demo content in `src/lib/data/landing.ts` rather than embedding it in presentation components.
4. Store all image assets in `public/images` and reference them using root-relative paths.
5. Run type checks and a production build before merging changes.

## License

The application code is provided for adaptation in the Recipeon project. Confirm licenses and ownership before redistributing the generated food imagery separately from the app.

## Contact

Add the official Recipeon website, app support email, and social links before production launch.
