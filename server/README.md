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
| `pnpm test` | Runs the full 12-test suite verifying catalog schemas, recipe matching, and validation |
| `pnpm typecheck` | Performs TypeScript static type checking without emitting files |
| `pnpm seed` | Seeds MongoDB collections (`ingredients` and `recipes`) from `catalog.json` |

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
```

---

## 📁 Project Architecture

```
server/
├── api/
│   └── index.js             # Compiled serverless bundle for Vercel
├── public/
│   └── index.html           # Landing status page
├── scripts/
│   └── seed-mongo.ts        # Database seed script for MongoDB
├── src/
│   ├── ai.ts                # Gemini AI prompt orchestration and structured JSON parsing
│   ├── app.ts               # Hono HTTP router, middleware, and route handlers
│   ├── cache.ts             # In-memory TTL cache for suggestion queries
│   ├── catalog.ts           # Centralized ingredient & recipe catalog loader (MongoDB + fallback)
│   ├── db.ts                # MongoDB connection pool and collection helpers
│   ├── index.ts             # Local development HTTP server runner
│   ├── match.ts             # Deterministic rule-based recipe matching algorithm
│   ├── rateLimit.ts         # In-memory IP rate limiter
│   ├── schema.ts            # Zod validation schemas and TypeScript types
│   ├── test.ts              # Unit and integration test runner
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

## 🧪 Postman Documentation

The full Postman collection is included in the project:
- File: [postman_collection.json](file:///home/abdullah/Downloads/fridge-recipe/server/postman_collection.json)
- Import this file directly into [Postman](https://www.postman.com/) to test all routes with pre-configured headers, query parameters, and example responses.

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
