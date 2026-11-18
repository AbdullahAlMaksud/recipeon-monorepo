export const SCHEMA_V1_STATEMENTS = [
  // 1. Migrations tracker
  `CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL
  );`,

  // 2. Synchronization metadata
  `CREATE TABLE IF NOT EXISTS sync_metadata (
    key TEXT PRIMARY KEY,
    last_cursor TEXT,
    last_updated_since TEXT,
    schema_version INTEGER NOT NULL DEFAULT 2,
    bootstrap_complete INTEGER NOT NULL DEFAULT 0,
    last_sync_at TEXT,
    image_base_url TEXT,
    metadata_json TEXT
  );`,

  // 3. Ingredients table
  `CREATE TABLE IF NOT EXISTS ingredients (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    name_en TEXT NOT NULL,
    category TEXT NOT NULL,
    image TEXT,
    emoji TEXT,
    staple INTEGER NOT NULL DEFAULT 0,
    created_at TEXT,
    updated_at TEXT,
    deleted_at TEXT
  );`,

  // 4. Recipes table
  `CREATE TABLE IF NOT EXISTS recipes (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    name_en TEXT,
    description_bn TEXT,
    cook_time_min INTEGER NOT NULL DEFAULT 30,
    servings INTEGER NOT NULL DEFAULT 2,
    difficulty TEXT NOT NULL DEFAULT 'medium',
    source_type TEXT NOT NULL DEFAULT 'manual',
    is_verified INTEGER NOT NULL DEFAULT 0,
    average_rating REAL NOT NULL DEFAULT 0,
    rating_count INTEGER NOT NULL DEFAULT 0,
    image TEXT,
    cover_images TEXT,
    steps_bn TEXT,
    tips_bn TEXT,
    video_url TEXT,
    nutrition TEXT,
    created_at TEXT,
    updated_at TEXT,
    deleted_at TEXT
  );`,

  // 5. Recipe-Ingredients flat relation for offline relational filtering
  `CREATE TABLE IF NOT EXISTS recipe_ingredients (
    recipe_id TEXT NOT NULL,
    ingredient_id TEXT NOT NULL,
    qty_bn TEXT,
    optional INTEGER NOT NULL DEFAULT 0,
    staple INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (recipe_id, ingredient_id)
  );`,

  // 6. Ratings table
  `CREATE TABLE IF NOT EXISTS ratings (
    recipe_id TEXT NOT NULL,
    installation_id TEXT NOT NULL,
    rating INTEGER NOT NULL,
    user_rating INTEGER,
    average_rating REAL,
    rating_count INTEGER,
    is_pending_sync INTEGER NOT NULL DEFAULT 0,
    synced_at TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (recipe_id, installation_id)
  );`,

  // 7. Image metadata table
  `CREATE TABLE IF NOT EXISTS image_metadata (
    image_key TEXT PRIMARY KEY,
    version TEXT,
    local_uri TEXT,
    download_status TEXT NOT NULL DEFAULT 'idle',
    file_size INTEGER,
    last_verified_at TEXT,
    updated_at TEXT NOT NULL
  );`,

  // 8. User Saved (Favorites) table - Local Only
  `CREATE TABLE IF NOT EXISTS saved_recipes (
    recipe_id TEXT PRIMARY KEY,
    saved_at TEXT NOT NULL,
    notes TEXT,
    snapshot_json TEXT
  );`,

  // 9. User Recipe History table - Local Only
  `CREATE TABLE IF NOT EXISTS recipe_history (
    id TEXT PRIMARY KEY,
    recipe_id TEXT NOT NULL,
    viewed_at TEXT NOT NULL,
    action_type TEXT NOT NULL DEFAULT 'view',
    snapshot_json TEXT
  );`,

  // Indices for query performance
  `CREATE INDEX IF NOT EXISTS idx_ingredients_category ON ingredients(category);`,
  `CREATE INDEX IF NOT EXISTS idx_ingredients_staple ON ingredients(staple);`,
  `CREATE INDEX IF NOT EXISTS idx_ingredients_name_bn ON ingredients(name_bn);`,
  `CREATE INDEX IF NOT EXISTS idx_ingredients_name_en ON ingredients(name_en);`,
  `CREATE INDEX IF NOT EXISTS idx_recipes_source_type ON recipes(source_type);`,
  `CREATE INDEX IF NOT EXISTS idx_recipes_is_verified ON recipes(is_verified);`,
  `CREATE INDEX IF NOT EXISTS idx_recipes_average_rating ON recipes(average_rating);`,
  `CREATE INDEX IF NOT EXISTS idx_recipes_name_bn ON recipes(name_bn);`,
  `CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);`,
  `CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_ingredient ON recipe_ingredients(ingredient_id);`,
  `CREATE INDEX IF NOT EXISTS idx_saved_recipes_saved_at ON saved_recipes(saved_at DESC);`,
  `CREATE INDEX IF NOT EXISTS idx_recipe_history_viewed_at ON recipe_history(viewed_at DESC);`,
];

export const SCHEMA_V2_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS saved_recipes (
    recipe_id TEXT PRIMARY KEY,
    saved_at TEXT NOT NULL,
    notes TEXT,
    snapshot_json TEXT
  );`,
  `CREATE TABLE IF NOT EXISTS recipe_history (
    id TEXT PRIMARY KEY,
    recipe_id TEXT NOT NULL,
    viewed_at TEXT NOT NULL,
    action_type TEXT NOT NULL DEFAULT 'view',
    snapshot_json TEXT
  );`,
  `CREATE INDEX IF NOT EXISTS idx_saved_recipes_saved_at ON saved_recipes(saved_at DESC);`,
  `CREATE INDEX IF NOT EXISTS idx_recipe_history_viewed_at ON recipe_history(viewed_at DESC);`,
];
