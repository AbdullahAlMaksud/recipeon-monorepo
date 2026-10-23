# Patil Recipe API Server (পাতিল) 🍲

High-performance, lightweight backend for the **Patil** culinary assistant, built with [Hono](https://hono.dev/), Node.js, TypeScript, and MongoDB, powered by Google Gemini AI for smart recipe suggestions.

---

## ⚡ Package Manager: pnpm Only

This project **strictly uses [pnpm](https://pnpm.io/)** as its package manager. Do not use `npm` or `yarn`.

### Prerequisites
- Node.js `v20.x` or `v24.x`
- pnpm `v9.x` or `v11.x` (`corepack enable pnpm` or `npm install -g pnpm`)
- MongoDB Atlas cluster or local MongoDB instance

### Installation

```bash
# Clone the repository and navigate to server directory
cd server

# Install all dependencies with pnpm
pnpm install
```

---

## 🚀 Available Scripts

Run all scripts using `pnpm`:

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts the local development server with hot-reload via `tsx watch` |
| `pnpm start` | Runs the server in production mode |
| `pnpm build` | Bundles the serverless entrypoint (`src/vercel.ts` → `api/index.js`) using `esbuild` |
| `pnpm test` | Runs the full 48-test suite verifying V1 catalog/matching and V2 sync/ratings/admin/image APIs |
| `pnpm typecheck` | Performs TypeScript static type checking without emitting files |
| `pnpm seed` | Seeds MongoDB collections (`ingredients` and `recipes`) from `catalog.json` |
| `pnpm migrate:v2` | Runs safe, additive, idempotent V2 schema migration and ensures required indexes |

---

## ⚙️ Environment Variables

Create a `.env` file in the `server` directory (reference `.env.example`):

```ini
# Server Port
PORT=8787

# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=patil

# Google Gemini AI (Optional - matching engine operates offline if omitted)
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-3.5-flash-lite

# Public GitHub Asset Repository for Images (or Cloudflare R2 / CDN)
IMAGE_BASE_URL=https://raw.githubusercontent.com/OWNER/rannabanna-assets/main

# V2 Admin Authentication (Optional - if omitted, verification endpoint safely returns 503)
ADMIN_API_KEY=your_secure_admin_api_key_here
```

---

## 📁 Project Architecture

```
server/
├── api/
│   └── index.js             # Compiled serverless bundle for Vercel
├── doc/
│   ├── AI_DOCUMENTATION.md  # Detailed Bengali AI workflow and persistence documentation
│   ├── V2_API_DOCUMENTATION.md # Comprehensive Bengali V2 Modular API & Sync documentation
│   └── postman_collection.json # Full Postman collection (v2.1.0) with V1 and V2 endpoints
├── public/
│   └── index.html           # Landing status page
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
├── pnpm-lock.yaml           # pnpm lockfile
├── pnpm-workspace.yaml      # pnpm workspace configuration
├── postman_collection.json  # Comprehensive Postman API collection (v2.1.0)
└── vercel.json              # Vercel deployment routing configuration
```

---

## 📡 API Endpoints

### 1. `GET /health`
Returns server status, AI configuration state, and loaded recipe count.
```json
{
  "ok": true,
  "ai": true,
  "recipes": 146
}
```

### 2. `GET /get-all-ingrediants` (or `/get-all-ingredients`)
Consolidated ingredients endpoint supporting both paginated browsing/searching and flat lists for fridge pickers.

**Query Parameters:**
- `staple` (boolean: `false` to hide pantry essentials like salt/oil for the fridge selector, `true` for staples only, omitted for all)
- `paginate` (boolean: `false` or `flat=true` to return a direct flat array `Ingredient[]` with 1-hour cache header, `true` [default] for paginated response `{ success: true, data: [...], pagination: { ... } }`)
- `page` (number, default: `1`)
- `limit` (number, default: `20`, max: `500`)
- `search` or `q` (string, case-insensitive Bangla/English/slug search)
- `category` (string: `vegetable`, `meat_egg`, `fish`, `leafy`, `lentil_grain`, `baking`, `staple`, or `all`)
- `sort` (string: `category`, `name`, `nameEn`, default: `category`)
- `order` (string: `asc`, `desc`, default: `asc`)

**Examples:**
- `GET /get-all-ingrediants?staple=false&paginate=false` : Flat list of all 290 fridge-cookable ingredients for mobile pickers.
- `GET /get-all-ingrediants?category=vegetable&page=1&limit=10` : Paginated vegetable ingredients.

### 3. `GET /get-recipes`
Retrieves recipes with matching algorithms and pagination. Searches across both standard catalog recipes and AI-generated recipes stored in the database.

**Query Parameters:**
- `ingredients` (comma-separated string, e.g. `egg,potato` — matches ingredients across both collections)
- `source` (string: `all` [default], `catalog`, or `ai` — filters which recipes to return)
- `page` (number, default: `1`)
- `limit` (number, default: `10`, max: `100`)

**Response Attributes for Distinguishing Recipes:**
Every recipe object includes:
- `source`: `"ai"` or `"catalog"`
- `isAi`: `true` (if AI-generated) or `false` (if standard catalog recipe)
- `badge`: `"AI Generated"` or `"Catalog"`
- `id`: AI recipes have IDs prefixed with `ai-` (e.g. `ai-3947cde4bd`), while catalog recipes use human slugs (e.g. `dimer-jhol`)

### 4. `GET /get-recipe` (or `/get-recipe/:id`)
Returns the complete recipe detail by `id`, `slug`, or MongoDB `_id`. Automatically checks both the catalog collection and AI-generated collection.

### 5. `POST /suggest`
Primary recommendation endpoint. Takes selected items, matches catalog recipes, invokes Gemini AI for smart ranking and new dish generation, and saves AI recipes to MongoDB.

**Payload:**
```json
{
  "items": ["potato", "egg"]
}
```

### 6. `GET /ai-recipes`
Returns the 50 most recently generated and saved AI recipes from the `ai_recipes` collection.

---

## 📱 V2 Modular Mobile API (Offline-First)

The server includes a dedicated **V2 Modular API** at `/api/v2` designed for offline-first mobile applications:

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v2/sync/bootstrap` | `GET` | Initial offline dataset with revision snapshot cursor and relational mappings |
| `/api/v2/sync/changes` | `GET` | Incremental change feed using deterministic base64url sequence cursors |
| `/api/v2/recipes` | `GET` | Recipe catalog with filters (`sourceType`, `isVerified`, `rating`, `difficulty`) |
| `/api/v2/recipes/:id` | `GET` | Single recipe details with enriched ingredient relationships |
| `/api/v2/recipes/:id/ratings/me` | `PUT` | Anonymous device-based rating (1-5) with server-side atomic aggregation |
| `/api/v2/recipes/:id/ratings/me` | `GET` | Fetch rating previously submitted by the device |
| `/api/v2/recipes/:id/ratings/summary` | `GET` | Aggregate rating summary (average, count) and caller rating |
| `/api/v2/ingredients` | `GET` | Ingredients catalog (supports paginated and flat lists) |
| `/api/v2/ingredients/:id` | `GET` | Ingredient details with recipe usage count |
| `/api/v2/admin/recipes/:id/verification` | `PATCH` | Admin-only recipe verification status update (`ADMIN_API_KEY`) |
| `/api/v2` | `GET` | V2 API metadata and sitemap discovery |

📖 **Detailed Bengali V2 Documentation**: [doc/V2_API_DOCUMENTATION.md](file:///home/abdullah/MyProject/recipeon-monorepo/server/doc/V2_API_DOCUMENTATION.md)

---

## 🧪 Postman Documentation & Testing

Comprehensive Postman v2.1.0 collections containing both V1 and V2 endpoints with request bodies, query parameters, and example responses are included in:
- [server/doc/postman_collection.json](file:///home/abdullah/MyProject/recipeon-monorepo/server/doc/postman_collection.json)
- [server/postman_collection.json](file:///home/abdullah/MyProject/recipeon-monorepo/server/postman_collection.json)

Import either file directly into [Postman](https://www.postman.com/) to begin testing immediately.


---

## 🌐 Deployment to Vercel

The server is optimized for zero-cold-start deployment on Vercel Serverless Functions:

1. Install Vercel CLI: `pnpm add -g vercel`
2. Link project: `vercel link`
3. Set environment variables on Vercel Dashboard:
   - `MONGODB_URI`
   - `MONGODB_DB` (e.g. `patil`)
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (e.g. `gemini-3.5-flash-lite`)
4. Build and deploy:
   ```bash
   pnpm run build
   vercel --prod
   ```
