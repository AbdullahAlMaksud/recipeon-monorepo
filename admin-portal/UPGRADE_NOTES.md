# Admin Portal UI Refresh

## Changes
- Redesigned the app shell with a white-first shadcn/ui-inspired dashboard, fixed desktop sidebar, responsive mobile navigation, neutral surfaces, and more whitespace.
- Added reusable local shadcn-style primitives: Button, Input, Card, and Badge; added `components.json` so the shadcn CLI can be used later.
- Added `i18next` + `react-i18next`; English is the default language and users can switch to Bangla. Language choice is stored in local storage.
- Localized visible Bengali labels via a translation dictionary while preserving all API routes and CRUD / verification / promotion handlers.
- Updated the package manifest for current stable compatible versions as of 2026-10-29. Next.js remains at 16.4.3 (current stable), while React/React DOM, Tailwind CSS, i18next, react-i18next, ESLint, TypeScript, and the Node type declarations are updated in `package.json`.

## Install and run

Run `npm install` first to resolve the refreshed dependency manifest and generate a new `package-lock.json`, then use `npm run dev` or `npm run build`.

The package registry was unreachable from the editing environment, so a fresh lockfile could not be generated and a full dependency-backed build/lint could not be executed here. Source syntax and static translation-key coverage were checked separately.

## Configuration

Copy `.env.example` to `.env.local` and set your existing MongoDB variables before running the application. API route behavior and backend persistence logic were intentionally left unchanged.
