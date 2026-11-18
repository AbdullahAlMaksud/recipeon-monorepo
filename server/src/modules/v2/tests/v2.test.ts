import assert from 'node:assert/strict';
import app from '../../../app';
import { recipesRepository } from '../repositories/recipes.repository';
import { ratingsRepository } from '../repositories/ratings.repository';
import { syncRepository } from '../repositories/sync.repository';
import { decodeCursor, encodeCursor, MAX_CURSOR_AGE_MS } from '../utils/cursor';
import { validateImageKey, resolveImageUrl, deriveImageKey, DEFAULT_IMAGE_BASE_URL } from '../utils/image';
import { runV2Migration } from '../services/migration.service';
import { getDb, saveAiRecipes } from '../../../db';

let passed = 0;
let total = 0;

export async function runV2Tests() {
  console.log('\n--- Running V2 Modular API & Backward Compatibility Tests ---\n');

  async function test(name: string, fn: () => void | Promise<void>) {
    total += 1;
    try {
      await fn();
      passed += 1;
      console.log(`  ok  ${name}`);
    } catch (err) {
      console.error(`FAIL  ${name}`);
      throw err;
    }
  }

  // Helper for requests
  const req = (path: string, options?: RequestInit) => app.request(path, options);

  // --------------------------------------------------------------------------
  // 1. V1 Endpoints Backward Compatibility
  // --------------------------------------------------------------------------
  await test('V1: GET / retains exact status and structure', async () => {
    const res = await req('/');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.ok, true);
    assert.equal(json.name, 'Patil Recipe Server API (পাতিল)');
    assert.ok(json.endpoints.health);
    assert.ok(json.endpoints.allIngredients);
    assert.ok(json.endpoints.recipes);
  });

  await test('V1: GET /health returns standard health check', async () => {
    const res = await req('/health');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.ok, true);
    assert.equal(typeof json.ai, 'boolean');
    assert.equal(typeof json.recipes, 'number');
  });

  await test('V1: GET /ingredients redirects to /get-all-ingrediants with 308', async () => {
    const res = await req('/ingredients');
    assert.equal(res.status, 308);
  });

  await test('V1: GET /get-all-ingrediants returns original pagination contract', async () => {
    const res = await req('/get-all-ingrediants?page=1&limit=5');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.equal(json.data.length, 5);
    assert.equal(json.pagination.page, 1);
    assert.equal(json.pagination.limit, 5);
    assert.ok(typeof json.pagination.total === 'number');
    assert.ok(typeof json.pagination.totalPages === 'number');
  });

  await test('V1: GET /get-recipes returns original V1 recipe format', async () => {
    const res = await req('/get-recipes?limit=2');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.length > 0);
    const first = json.data[0];
    assert.ok('id' in first);
    assert.ok('nameBn' in first);
    assert.ok('coverImage' in first);
    assert.ok('time' in first);
    assert.ok('badge' in first);
    assert.ok('source' in first);
  });

  await test('V1: GET /get-recipe?id=dimer-jhol returns full V1 recipe details', async () => {
    const res = await req('/get-recipe?id=dimer-jhol');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.equal(json.data.id, 'dimer-jhol');
    assert.ok(Array.isArray(json.data.ingredients));
    assert.ok(Array.isArray(json.data.steps));
  });

  // --------------------------------------------------------------------------
  // 2. V2 Discovery & Namespace
  // --------------------------------------------------------------------------
  await test('V2: GET /api/v2 returns V2 metadata and sitemap', async () => {
    const res = await req('/api/v2');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.ok, true);
    assert.equal(json.version, '2.0.0');
    assert.ok(json.endpoints.syncBootstrap);
    assert.ok(json.endpoints.syncChanges);
    assert.ok(json.endpoints.recipes);
    assert.ok(json.endpoints.recipeRating);
    assert.ok(json.endpoints.adminVerification);
  });

  // --------------------------------------------------------------------------
  // 3. V2 Recipe APIs
  // --------------------------------------------------------------------------
  await test('V2: GET /api/v2/recipes returns V2 recipe schema with extensions', async () => {
    const res = await req('/api/v2/recipes?limit=5');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.length > 0);

    const r = json.data[0];
    assert.ok('id' in r);
    assert.ok('nameBn' in r);
    assert.ok('sourceType' in r);
    assert.ok(['manual', 'ai'].includes(r.sourceType));
    assert.ok('isVerified' in r);
    assert.equal(typeof r.isVerified, 'boolean');
    assert.ok('averageRating' in r);
    assert.equal(typeof r.averageRating, 'number');
    assert.ok('ratingCount' in r);
    assert.equal(typeof r.ratingCount, 'number');
    assert.ok('createdAt' in r);
    assert.ok('updatedAt' in r);

    // Pagination
    assert.equal(json.pagination.page, 1);
    assert.equal(json.pagination.limit, 5);
  });

  await test('V2: GET /api/v2/recipes supports filtering by sourceType and isVerified', async () => {
    const resManual = await req('/api/v2/recipes?sourceType=manual');
    const jsonManual = await resManual.json() as any;
    assert.ok(jsonManual.data.every((r: any) => r.sourceType === 'manual'));

    const resUnverified = await req('/api/v2/recipes?isVerified=false');
    const jsonUnverified = await resUnverified.json() as any;
    assert.ok(jsonUnverified.data.every((r: any) => r.isVerified === false));
  });

  await test('V2: GET /api/v2/recipes/:id returns single recipe with lean ingredient references', async () => {
    const res = await req('/api/v2/recipes/dimer-jhol');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.equal(json.data.id, 'dimer-jhol');
    assert.ok(Array.isArray(json.data.ingredients));
    assert.ok(json.data.ingredients.length > 0);

    const egg = json.data.ingredients.find((i: any) => i.ingredientId === 'egg');
    assert.ok(egg, 'Egg ingredient relation must be present');
    assert.ok('optional' in egg);
    assert.ok('staple' in egg);
    assert.ok('qtyBn' in egg);
  });

  await test('V2: GET /api/v2/recipes/:id returns 404 for unknown recipe', async () => {
    const res = await req('/api/v2/recipes/unknown-recipe-999');
    assert.equal(res.status, 404);
    const json = await res.json() as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'recipe_not_found');
  });

  // --------------------------------------------------------------------------
  // 4. V2 Ingredient APIs
  // --------------------------------------------------------------------------
  await test('V2: GET /api/v2/ingredients returns paginated ingredients', async () => {
    const res = await req('/api/v2/ingredients?limit=10');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.length <= 10);
    assert.ok(json.pagination);
  });

  await test('V2: GET /api/v2/ingredients?paginate=false returns complete list without pagination', async () => {
    const res = await req('/api/v2/ingredients?paginate=false');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.ok(json.data.length > 10);
    assert.equal(json.pagination, undefined);
  });

  await test('V2: GET /api/v2/ingredients/:id returns ingredient details and recipe usage count', async () => {
    const res = await req('/api/v2/ingredients/potato');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.equal(json.data.ingredient.id, 'potato');
    assert.equal(json.data.ingredient.nameBn, 'আলু');
    assert.ok(typeof json.data.usedInRecipesCount === 'number');
    assert.ok(json.data.usedInRecipesCount >= 1);
  });

  await test('V2: GET /api/v2/ingredients/:id returns 404 for non-existent ingredient', async () => {
    const res = await req('/api/v2/ingredients/non-existent-xyz');
    assert.equal(res.status, 404);
    const json = await res.json() as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'ingredient_not_found');
  });

  // --------------------------------------------------------------------------
  // 5. V2 Anonymous Device Rating
  // --------------------------------------------------------------------------
  await test('V2: PUT /api/v2/recipes/:id/ratings/me submits rating and updates aggregates safely', async () => {
    ratingsRepository.clearInMemory();
    const db = getDb();
    if (db) {
      try {
        await db.collection('ratings').deleteMany({ recipeId: 'dimer-jhol' });
        await recipesRepository.updateRatingAggregate('dimer-jhol', 0, 0);
      } catch {}
    }

    const device1 = 'device-uuid-aaaa-1111';
    const res1 = await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 5, installationId: device1 }),
    });

    assert.equal(res1.status, 200);
    const json1 = await res1.json() as any;
    assert.equal(json1.success, true);
    assert.equal(json1.data.recipeId, 'dimer-jhol');
    assert.equal(json1.data.rating, 5);
    assert.equal(json1.data.ratingCount, 1);
    assert.equal(json1.data.averageRating, 5);

    // Second device gives rating: 3 -> average should become (5 + 3) / 2 = 4.0, count = 2
    const device2 = 'device-uuid-bbbb-2222';
    const res2 = await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 3, installationId: device2 }),
    });

    assert.equal(res2.status, 200);
    const json2 = await res2.json() as any;
    assert.equal(json2.success, true);
    assert.equal(json2.data.ratingCount, 2);
    assert.equal(json2.data.averageRating, 4);

    // Same device updates rating from 5 to 1 -> count stays 2, average becomes (1 + 3) / 2 = 2.0
    const res3 = await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 1, installationId: device1 }),
    });

    assert.equal(res3.status, 200);
    const json3 = await res3.json() as any;
    assert.equal(json3.data.ratingCount, 2);
    assert.equal(json3.data.averageRating, 2);

    // Verify recipe record itself was updated
    const recipe = await recipesRepository.findById('dimer-jhol');
    assert.equal(recipe?.averageRating, 2);
    assert.equal(recipe?.ratingCount, 2);
  });

  await test('V2: PUT /api/v2/recipes/:id/ratings/me rejects invalid ratings and short installation IDs', async () => {
    // Rating out of bounds (6)
    const resOver = await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 6, installationId: 'device-uuid-valid-123' }),
    });
    assert.equal(resOver.status, 400);

    // Non-integer rating (4.5)
    const resFloat = await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 4.5, installationId: 'device-uuid-valid-123' }),
    });
    assert.equal(resFloat.status, 400);

    // Installation ID too short (< 8 chars)
    const resShortId = await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 4, installationId: 'short' }),
    });
    assert.equal(resShortId.status, 400);

    // AI-generated recipe rating auto-creates stub recipe and updates rating
    const resAi = await req('/api/v2/recipes/ai-tomato-dal-123/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        rating: 5,
        installationId: 'device-uuid-ai-user-123',
        nameBn: 'টমেটো দিয়ে মসুর ডাল',
        sourceType: 'ai',
      }),
    });
    assert.equal(resAi.status, 200);
    const jsonAi = await resAi.json() as any;
    assert.equal(jsonAi.success, true);
    assert.equal(jsonAi.data.recipeId, 'ai-tomato-dal-123');
    assert.equal(jsonAi.data.rating, 5);
    assert.equal(jsonAi.data.averageRating, 5);
    assert.equal(jsonAi.data.ratingCount, 1);
  });

  await test('V2: GET /api/v2/recipes/:id/ratings/summary returns aggregate rating and caller rating', async () => {
    // With installation ID
    const resWithId = await req('/api/v2/recipes/dimer-jhol/ratings/summary?installationId=device-uuid-aaaa-1111');
    assert.equal(resWithId.status, 200);
    const jsonWithId = await resWithId.json() as any;
    assert.equal(jsonWithId.success, true);
    assert.equal(jsonWithId.data.recipeId, 'dimer-jhol');
    assert.equal(typeof jsonWithId.data.averageRating, 'number');
    assert.equal(typeof jsonWithId.data.ratingCount, 'number');
    assert.equal(jsonWithId.data.userRating, 1);
    assert.equal(jsonWithId.data.myRating, 1);

    // Without installation ID
    const resNoId = await req('/api/v2/recipes/dimer-jhol/ratings/summary');
    assert.equal(resNoId.status, 200);
    const jsonNoId = await resNoId.json() as any;
    assert.equal(jsonNoId.data.userRating, null);

    // Unknown recipe ID returns 404
    const res404 = await req('/api/v2/recipes/unknown-recipe-999/ratings/summary');
    assert.equal(res404.status, 404);
  });

  // --------------------------------------------------------------------------
  // 6. V2 Admin Recipe Verification
  // --------------------------------------------------------------------------
  await test('V2: PATCH verification is blocked with 503 when ADMIN_API_KEY is unset', async () => {
    delete process.env.ADMIN_API_KEY;

    const res = await req('/api/v2/admin/recipes/dimer-jhol/verification', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ isVerified: true }),
    });

    assert.equal(res.status, 503);
    const json = await res.json() as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'admin_auth_not_configured');
  });

  await test('V2: PATCH verification rejects unauthorized requests with 401 when key is invalid', async () => {
    process.env.ADMIN_API_KEY = 'secret-admin-key-777';

    // No auth header
    const resNoAuth = await req('/api/v2/admin/recipes/dimer-jhol/verification', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ isVerified: true }),
    });
    assert.equal(resNoAuth.status, 401);

    // Wrong auth header
    const resWrongAuth = await req('/api/v2/admin/recipes/dimer-jhol/verification', {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        'x-admin-key': 'wrong-key',
      },
      body: JSON.stringify({ isVerified: true }),
    });
    assert.equal(resWrongAuth.status, 401);
  });

  await test('V2: PATCH verification succeeds for authorized admin and updates status', async () => {
    process.env.ADMIN_API_KEY = 'secret-admin-key-777';

    const res = await req('/api/v2/admin/recipes/dimer-jhol/verification', {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        'x-admin-key': 'secret-admin-key-777',
      },
      body: JSON.stringify({ isVerified: true }),
    });

    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.equal(json.data.id, 'dimer-jhol');
    assert.equal(json.data.isVerified, true);

    const recipe = await recipesRepository.findById('dimer-jhol');
    assert.equal(recipe?.isVerified, true);

    // Reset back
    await req('/api/v2/admin/recipes/dimer-jhol/verification', {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        'authorization': 'Bearer secret-admin-key-777',
      },
      body: JSON.stringify({ isVerified: false }),
    });
  });

  // --------------------------------------------------------------------------
  // 7. V2 Sync Bootstrap
  // --------------------------------------------------------------------------
  await test('V2: GET /api/v2/sync/bootstrap returns complete initial dataset & snapshot cursor', async () => {
    const res = await req('/api/v2/sync/bootstrap');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);

    const data = json.data;
    assert.ok(Array.isArray(data.recipes));
    assert.ok(Array.isArray(data.ingredients));
    assert.ok(Array.isArray(data.categories));
    assert.ok(Array.isArray(data.recipeIngredients));

    // Metadata
    assert.ok(data.metadata.cursor);
    assert.ok(data.metadata.serverTime);
    assert.ok(typeof data.metadata.totalRecipes === 'number');
    assert.ok(typeof data.metadata.totalIngredients === 'number');
    assert.equal(data.metadata.schemaVersion, 2);

    // Relational ingredients check for local offline filtering
    assert.ok(data.recipeIngredients.length > 0);
    const sample = data.recipeIngredients[0];
    assert.ok('recipeId' in sample);
    assert.ok('ingredientId' in sample);
    assert.ok('optional' in sample);
    assert.ok('staple' in sample);
  });

  // --------------------------------------------------------------------------
  // 8. V2 Sync Incremental Changes & Cursor Handling
  // --------------------------------------------------------------------------
  await test('V2: Cursor encode and decode is deterministic and validates safely', () => {
    const cursor = encodeCursor(105);
    const decoded = decodeCursor(cursor);
    assert.equal(decoded.valid, true);
    if (decoded.valid) {
      assert.equal(decoded.cursor.seq, 105);
    }

    // Default / empty cursor
    assert.equal(decodeCursor('').valid, true);
    assert.equal(decodeCursor(undefined).valid, true);

    // Invalid / malformed cursor
    const invalid = decodeCursor('not-valid-base64-random!@#');
    assert.equal(invalid.valid, false);
  });

  await test('V2: GET /api/v2/sync/changes rejects invalid cursor with 400', async () => {
    const res = await req('/api/v2/sync/changes?cursor=malformed_non_base64_json!@#');
    assert.equal(res.status, 400);
    const json = await res.json() as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'invalid_cursor');
  });

  await test('V2: Incremental sync captures mutations performed in V2', async () => {
    // 1. Get current bootstrap cursor
    const bootRes = await req('/api/v2/sync/bootstrap');
    const bootJson = await bootRes.json() as any;
    const initialCursor = bootJson.data.metadata.cursor;

    // 2. Perform a mutation (submit rating)
    await req('/api/v2/recipes/dimer-jhol/ratings/me', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rating: 5, installationId: 'device-sync-test-9999' }),
    });

    // 3. Request changes since initialCursor
    const changesRes = await req(`/api/v2/sync/changes?cursor=${initialCursor}`);
    assert.equal(changesRes.status, 200);
    const changesJson = await changesRes.json() as any;
    assert.equal(changesJson.success, true);
    assert.ok(Array.isArray(changesJson.data.changes));
    assert.ok(changesJson.data.changes.length >= 1);

    const recipeChange = changesJson.data.changes.find(
      (c: any) => c.entityType === 'recipe' && c.entityId === 'dimer-jhol',
    );
    assert.ok(recipeChange, 'Mutation must appear in changes feed');
    assert.equal(recipeChange.operation, 'update');

    // 4. Requesting with nextCursor yields no more changes
    const nextCursor = changesJson.data.nextCursor;
    const emptyRes = await req(`/api/v2/sync/changes?cursor=${nextCursor}`);
    const emptyJson = await emptyRes.json() as any;
    assert.equal(emptyJson.data.changes.length, 0);
    assert.equal(emptyJson.data.hasMore, false);
  });

  await test('V2: Mutations in V1 write paths (saveAiRecipes) propagate to V2 sync', async () => {
    const bootRes = await req('/api/v2/sync/bootstrap');
    const bootJson = await bootRes.json() as any;
    const cursorBefore = bootJson.data.metadata.cursor;

    // Call V1 write function saveAiRecipes
    await saveAiRecipes(
      [
        {
          id: 'ai-test-sync-recipe',
          nameBn: 'এআই স্পেশাল ডিম ভুনা',
          descriptionBn: 'স্বাদযুক্ত ডিম ভুনা',
          cookTimeMin: 25,
          servings: 2,
          difficulty: 'easy',
          ingredients: [
            { nameBn: 'ডিম', qtyBn: '২টি', status: 'have' },
          ],
          stepsBn: ['ডিম ভেজে নিন', 'মসলা কষিয়ে রান্না করুন'],
          matchPercent: 100,
        },
      ],
      ['egg'],
    );

    // Query V2 changes
    const changesRes = await req(`/api/v2/sync/changes?cursor=${cursorBefore}`);
    const changesJson = await changesRes.json() as any;
    assert.equal(changesRes.status, 200);

    const aiChange = changesJson.data.changes.find(
      (c: any) => c.entityId === 'ai-test-sync-recipe',
    );
    assert.ok(aiChange, 'V1 AI recipe write must be visible in V2 sync changes');
    assert.equal(aiChange.entityType, 'recipe');
    assert.equal(aiChange.operation, 'create');
  });

  // --------------------------------------------------------------------------
  // 9. Repeatable, Additive Safe Migration
  // --------------------------------------------------------------------------
  await test('V2 Migration: Safe, additive, idempotent on MongoDB collections', async () => {
    // Mock a MongoDB Db instance with updateMany and createIndex
    const updatedCalls: any[] = [];
    const indexCalls: any[] = [];

    const mockCollection = {
      updateMany: async (filter: any, update: any) => {
        updatedCalls.push({ filter, update });
        return { modifiedCount: 1 };
      },
      createIndex: async (index: any, opts?: any) => {
        indexCalls.push({ index, opts });
        return 'index_name';
      },
      updateOne: async () => ({ modifiedCount: 1 }),
    };

    const mockDb: any = {
      collection: (name: string) => mockCollection,
    };

    const report1 = await runV2Migration(mockDb);
    assert.equal(report1.success, true);
    assert.ok(report1.indexesCreated.length > 5);

    // Assert that isVerified is NEVER set to true automatically
    const isVerifiedCall = updatedCalls.find(
      (c) => c.filter.isVerified && c.filter.isVerified.$exists === false,
    );
    assert.ok(isVerifiedCall);
    assert.equal(isVerifiedCall.update.$set.isVerified, false);

    // Running second time should run the same additive queries without errors
    const report2 = await runV2Migration(mockDb);
    assert.equal(report2.success, true);
  });

  // --------------------------------------------------------------------------
  // 10. GitHub Image Hosting & Centralized URL Resolver
  // --------------------------------------------------------------------------
  await test('V2 Image: Valid image keys resolve to configurable GitHub Raw URLs', () => {
    delete process.env.IMAGE_BASE_URL;
    const defaultUrl = resolveImageUrl('/image/recipe/egg-curry.png');
    assert.equal(defaultUrl, `${DEFAULT_IMAGE_BASE_URL}/image/recipe/egg-curry.png`);

    // Configurable base URL
    process.env.IMAGE_BASE_URL = 'https://raw.githubusercontent.com/custom-owner/rannabanna-assets/main';
    const customUrl = resolveImageUrl('/image/egg/egg.png');
    assert.equal(customUrl, 'https://raw.githubusercontent.com/custom-owner/rannabanna-assets/main/image/egg/egg.png');

    // Trailing slash in base URL is safely normalized
    process.env.IMAGE_BASE_URL = 'https://raw.githubusercontent.com/custom-owner/rannabanna-assets/main/';
    const slashNormalized = resolveImageUrl('/image/vegetable/potato.png');
    assert.equal(
      slashNormalized,
      'https://raw.githubusercontent.com/custom-owner/rannabanna-assets/main/image/vegetable/potato.png',
    );
    delete process.env.IMAGE_BASE_URL;
  });

  await test('V2 Image: Invalid and malicious image keys are rejected safely', () => {
    // Protocol URLs rejected
    assert.equal(validateImageKey('https://malicious-site.com/image.png').valid, false);
    assert.equal(validateImageKey('http://evil.org/hack.png').valid, false);
    assert.equal(validateImageKey('//evil.org/hack.png').valid, false);

    // Path traversal rejected
    assert.equal(validateImageKey('/image/../../etc/passwd').valid, false);
    assert.equal(validateImageKey('/image/../secrets/token.png').valid, false);

    // Query strings and fragments rejected
    assert.equal(validateImageKey('/image/egg.png?token=secret').valid, false);
    assert.equal(validateImageKey('/image/egg.png#fragment').valid, false);

    // Non-image extensions rejected
    assert.equal(validateImageKey('/image/recipe/code.exe').valid, false);

    // Invalid keys do not crash resolver and return undefined
    assert.equal(resolveImageUrl('/image/../../etc/passwd'), undefined);
    assert.equal(resolveImageUrl('not-a-valid-key'), undefined);
    assert.equal(resolveImageUrl(undefined), undefined);
  });

  await test('V2 Image: API responses expose relative image key without server URL resolution', async () => {
    const res = await req('/api/v2/recipes/dimer-jhol');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.ok(json.data.image);
    assert.ok(json.data.image.startsWith('/image/'));
    assert.ok(Array.isArray(json.data.coverImages));
    assert.equal(json.data.imageUrl, undefined);

    // Check ingredients inside recipe are lean refs
    const egg = json.data.ingredients.find((i: any) => i.ingredientId === 'egg');
    assert.ok(egg);
    assert.equal(egg.ingredientId, 'egg');
  });

  await test('V2 Image: MongoDB documents store relative image keys, not complete URLs', async () => {
    const legacyDoc = {
      _id: 'sample-mongo-id',
      slug: 'dimer-jhol',
      image: 'https://images.unsplash.com/legacy-photo',
      coverImage: 'https://images.unsplash.com/legacy-photo',
    };

    let savedSetPayload: any = null;
    let savedUnsetPayload: any = null;

    const mockDb: any = {
      collection: (name: string) => ({
        find: () => ({
          toArray: async () => (name === 'recipes' ? [legacyDoc] : []),
        }),
        updateOne: async (_filter: any, update: any) => {
          if (name === 'recipes' && update.$set) {
            savedSetPayload = update.$set;
            savedUnsetPayload = update.$unset;
          }
          return { modifiedCount: 1 };
        },
        updateMany: async () => ({ modifiedCount: 0 }),
        createIndex: async () => 'idx',
      }),
    };

    await runV2Migration(mockDb);

    // Assert that image is set to relative key
    assert.ok(savedSetPayload);
    assert.equal(savedSetPayload.image, '/image/recipe/egg-curry.png');
    // Assert that complete URL (imageUrl) is stripped / not saved in MongoDB
    assert.ok(savedUnsetPayload);
    assert.ok('imageUrl' in savedUnsetPayload);
  });

  // --------------------------------------------------------------------------
  // 11. Advanced Sync: Bootstrap Pagination, Expired Cursors & Tombstones
  // --------------------------------------------------------------------------
  await test('V2 Sync: Paginated bootstrap returns deterministic metadata and nextPage', async () => {
    const res = await req('/api/v2/sync/bootstrap?page=1&limit=1');
    assert.equal(res.status, 200);
    const json = await res.json() as any;
    assert.equal(json.success, true);
    assert.equal(json.data.recipes.length, 1);
    assert.equal(json.data.metadata.isComplete, false);
    assert.equal(json.data.metadata.nextPage, 2);
    assert.ok(json.pagination);
    assert.equal(json.pagination.page, 1);
    assert.equal(json.pagination.limit, 1);
  });

  await test('V2 Sync: Expired cursor triggers HTTP 410 and requiresBootstrap signal', async () => {
    // 1. Cursor with expired timestamp (> 30 days)
    const oldTimestamp = Date.now() - (MAX_CURSOR_AGE_MS + 100000);
    const expiredCursor = encodeCursor(10, oldTimestamp);

    const resExpired = await req(`/api/v2/sync/changes?cursor=${expiredCursor}`);
    assert.equal(resExpired.status, 410);
    const jsonExpired = await resExpired.json() as any;
    assert.equal(jsonExpired.success, false);
    assert.equal(jsonExpired.error.code, 'cursor_expired');
    assert.equal(jsonExpired.error.requiresBootstrap, true);

    // 2. Cursor with purged sequence number older than retained log
    await syncRepository.recordChange('recipe', 'temp-recipe-1', 'create', {});
    await syncRepository.recordChange('recipe', 'temp-recipe-2', 'create', {});
    const latestSeq = await syncRepository.getLatestSeq();
    await syncRepository.purgeChangesBefore(latestSeq); // purge earlier changes

    const purgedSeqCursor = encodeCursor(1); // sequence 1 was purged
    const resPurged = await req(`/api/v2/sync/changes?cursor=${purgedSeqCursor}`);
    assert.equal(resPurged.status, 410);
    const jsonPurged = await resPurged.json() as any;
    assert.equal(jsonPurged.error.code, 'cursor_expired');
    assert.equal(jsonPurged.error.requiresBootstrap, true);
  });

  await test('V2 Sync: Tombstones record deletions and signal client record removal', async () => {
    // Record deletion tombstone
    const tombstone = await syncRepository.recordChange('recipe', 'recipe-to-remove', 'delete', {
      deletedAt: new Date().toISOString(),
    });

    const cursorBefore = encodeCursor(tombstone.seq - 1);
    const res = await req(`/api/v2/sync/changes?cursor=${cursorBefore}`);
    assert.equal(res.status, 200);
    const json = await res.json() as any;

    const deleteChange = json.data.changes.find(
      (c: any) => c.entityId === 'recipe-to-remove',
    );
    assert.ok(deleteChange, 'Tombstone change must be present in sync feed');
    assert.equal(deleteChange.operation, 'delete');
    assert.equal(deleteChange.entityType, 'recipe');
  });

  await test('V2 Recipe: Existing documents without new fields normalize safely', () => {
    const rawLegacyDoc = {
      _id: 'legacy-doc-123',
      id: 'dimer-jhol',
      nameBn: 'ডিম ঝোল',
      cookTimeMin: 20,
      servings: 2,
    };

    const normalized = recipesRepository.mapDocToV2Recipe(rawLegacyDoc);
    assert.equal(normalized.sourceType, 'manual');
    assert.equal(normalized.isVerified, false);
    assert.equal(normalized.averageRating, 0);
    assert.equal(normalized.ratingCount, 0);
    assert.equal(normalized.image, '/image/recipe/egg-curry.png');
    assert.equal(normalized.imageUrl, undefined);
  });

  await test('V2 Config: GET /api/v2/config returns imageBaseUrl and schemaVersion', async () => {
    const res = await req('/api/v2/config');
    assert.equal(res.status, 200);
    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(json.data.imageBaseUrl);
    assert.equal(json.data.schemaVersion, 2);
    assert.ok(json.data.serverTime);
  });

  await test('V2 Sync Bundle: GET /api/v2/sync/bundle returns full lean bundle without resolved URLs', async () => {
    const res = await req('/api/v2/sync/bundle');
    assert.equal(res.status, 200);
    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data.recipes));
    assert.ok(Array.isArray(json.data.ingredients));
    assert.ok(json.data.recipes.length > 0);
    assert.ok(json.data.ingredients.length > 0);
    assert.equal(json.data.metadata.isIncremental, false);
    assert.equal(json.data.metadata.schemaVersion, 2);

    const firstRecipe = json.data.recipes[0];
    assert.ok(firstRecipe.id);
    assert.ok(firstRecipe.image === null || firstRecipe.image.startsWith('/image/'));
    assert.equal(firstRecipe.imageUrl, undefined);
    assert.ok(Array.isArray(firstRecipe.ingredientRefs));
    if (firstRecipe.ingredientRefs.length > 0) {
      assert.ok(firstRecipe.ingredientRefs[0].ingredientId);
      assert.equal((firstRecipe.ingredientRefs[0] as any).nameBn, undefined);
    }
  });

  await test('V2 Sync Bundle: GET /api/v2/sync/bundle with updatedSince returns incremental response', async () => {
    const futureDate = new Date(Date.now() + 100000).toISOString();
    const res = await req(`/api/v2/sync/bundle?updatedSince=${encodeURIComponent(futureDate)}`);
    assert.equal(res.status, 200);
    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.metadata.isIncremental, true);
    assert.equal(json.data.recipes.length, 0);
  });

  console.log(`\nAll ${passed} V2 tests passed!\n`);
}

// If run directly
if (process.argv[1] && process.argv[1].endsWith('v2.test.ts')) {
  runV2Tests()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
