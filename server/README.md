# Recipeon Recipe & Sync API Server (রেসিপিয়ন)

High-performance, lightweight backend service for the **Recipeon** smart recipe matching platform, built with [Hono](https://hono.dev/), Node.js, TypeScript, and MongoDB Atlas, with optional Google Gemini AI for recipe drafting and recommendation workflows.

---

## Package Managers: Bun and pnpm

The server supports running and testing with either **Bun** or **pnpm**:

### Prerequisites
- Node.js `v20.x` or later (or Bun `v1.2` or later)
- pnpm `v10.x` or later (or Bun `v1.2` or later)
- MongoDB Atlas cluster or local MongoDB instance

### Installation

```bash
cd server

# Install dependencies using Bun
bun install

# Or using pnpm
pnpm install
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `bun run dev` / `pnpm dev` | Starts local development server with hot-reload via `tsx watch` |
| `bun run start` / `pnpm start` | Runs server in production mode |
| `bun run build` / `pnpm build` | Bundles serverless entrypoint (`src/vercel.ts` → `api/index.js`) using `esbuild` |
| `bun run test` / `pnpm test` | Runs complete 48-test suite verifying V1 catalog/matching and V2 sync/ratings/admin/image APIs |
| `bun run typecheck` / `pnpm typecheck` | Performs TypeScript static type checking (`tsc --noEmit`) |
| `bun run seed` / `pnpm seed` | Seeds MongoDB collections (`ingredients` and `recipes`) from catalog data |
| `bun run migrate:v2` / `pnpm migrate:v2` | Runs safe, additive, idempotent V2 schema migration and ensures indexes |

---

## Environment Variables

Create a `.env` file in the `server` directory (reference `.env.example`):

```ini
# Server Port
PORT=8787

# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=recipeon

# Google Gemini AI (Optional - matching engine operates offline if omitted)
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-2.5-flash

# Public GitHub Asset Repository for Images (or Cloudflare R2 / CDN)
IMAGE_BASE_URL=https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main/assets/

# V2 Admin Authentication (Optional - verification endpoint safely returns 503 if unset)
ADMIN_API_KEY=your_secure_admin_api_key_here
```

---

## Project Architecture

```text
server/
├── api/
│   └── index.js             # Compiled serverless bundle for Vercel deployment
├── doc/
│   ├── AI_DOCUMENTATION.md  # Detailed AI workflow and persistence documentation
│   ├── V2_API_DOCUMENTATION.md # Comprehensive V2 Modular API & Sync documentation
│   └── postman_collection.json # Postman collection (v2.1.0) with V1 and V2 endpoints
├── public/
│   └── index.html           # Server status landing page
├── scripts/
│   ├── seed-mongo.ts        # Database seed script for MongoDB
│   └── migrate-v2.ts        # Safe additive V2 database migration script
├── src/
│   ├── ai.ts                # Gemini AI prompt orchestration and structured JSON parsing
│   ├── app.ts               # Hono HTTP router, middleware, and route handlers
│   ├── cache.ts             # In-memory TTL cache for suggestion queries
│   ├── catalog.ts           # Centralized ingredient & recipe catalog loader (MongoDB + fallback)
│   ├── db.ts                # MongoDB connection pool and collection helpers
│   ├── index.ts             # Local development HTTP server runner
│   ├── match.ts             # Deterministic rule-based recipe matching algorithm
│   ├── modules/
│   │   └── v2/              # Dedicated V2 modular offline-first API module
│   │       ├── controllers/ # HTTP route controllers
│   │       ├── repositories/# MongoDB and fallback storage access
│   │       ├── routes/      # Hono route definitions
│   │       ├── services/    # Business logic (sync, ratings, verification)
│   │       ├── tests/       # V2 integration test suite
│   │       ├── types/       # Shared TypeScript definitions
│   │       ├── utils/       # Cursors, responses, rate limits, admin auth
│   │       └── validators/  # Zod request validators
│   ├── rateLimit.ts         # In-memory IP rate limiter
│   ├── schema.ts            # Zod validation schemas and TypeScript types
│   ├── test.ts              # Unit and integration test runner (V1 + V2)
│   └── vercel.ts            # Entrypoint adapter for Vercel Serverless Functions
├── package.json             # Scripts, dependencies, and project metadata
└── vercel.json              # Vercel deployment routing configuration
```

---

## API Endpoints

### 1. Health & Telemetry
- `GET /health` : Returns server operational status, database status, and active catalog count.

### 2. V1 Legacy Compatibility
- `GET /get-all-ingrediants` : Comprehensive ingredient query supporting pagination, search, category filter, and flat fridge-picker format (`?paginate=false`).
- `GET /get-recipes` : Multi-ingredient matching search across catalog and verified recipes.
- `GET /get-recipe?id=<id>` : Retrieves full details of a specific recipe.

### 3. V2 Offline Sync & Catalog Engine
- `GET /api/v2` : V2 API sitemap and capability metadata.
- `GET /api/v2/sync/bootstrap` : Returns full initial snapshot of recipes and ingredients for first-run mobile launch.
- `GET /api/v2/sync/changes?cursor=<cursor>` : Cursor-based incremental delta changes for background synchronization.
- `GET /api/v2/recipes` : Paginated, verified recipes with enriched metadata and rating summaries.
- `GET /api/v2/recipes/:id` : Single recipe with ingredients and computed image URLs.
- `PUT /api/v2/recipes/:id/ratings/me` : Anonymous user recipe rating submission with installation UUID.
- `PATCH /api/v2/recipes/:id/verification` : Admin endpoint for verifying and publishing AI recipes.

---

## License

Distributed under the MIT License. See [LICENSE](../LICENSE) for details.
