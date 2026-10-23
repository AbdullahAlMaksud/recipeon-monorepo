import { connectDb } from '../src/db';
import { runV2Migration } from '../src/modules/v2/services/migration.service';

export async function runCliMigration() {
  console.log('[migrate:v2] Starting safe, additive V2 migration...');
  const db = await connectDb();

  if (!db) {
    console.log('[migrate:v2] MongoDB is not configured or unavailable. Migration skipped for offline environment.');
    return;
  }

  try {
    const report = await runV2Migration(db);
    console.log('[migrate:v2] Migration complete!');
    console.log(`[migrate:v2] - Documents updated: ${report.recipesUpdated}`);
    console.log(`[migrate:v2] - Indexes ensured:`);
    for (const idx of report.indexesCreated) {
      console.log(`    ✓ ${idx}`);
    }
  } catch (err) {
    console.error('[migrate:v2] Migration error:', err);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith('migrate-v2.ts')) {
  runCliMigration()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[migrate:v2] Fatal error:', err);
      process.exit(1);
    });
}
