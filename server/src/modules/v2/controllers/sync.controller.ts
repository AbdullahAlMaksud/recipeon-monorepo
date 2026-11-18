import type { Context } from 'hono';
import { syncService } from '../services/sync.service';
import {
  SyncBootstrapQuerySchema,
  SyncBundleQuerySchema,
  SyncChangesQuerySchema,
} from '../validators/sync.validator';
import { jsonError, jsonSuccess } from '../utils/response';

export class SyncController {
  async bundle(c: Context) {
    const rawQuery = c.req.query();
    const parsed = SyncBundleQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid bundle query parameters', 400, details);
    }

    try {
      const data = await syncService.getBundle(parsed.data.updatedSince, parsed.data.schemaVersion);
      return jsonSuccess(c, data);
    } catch (err) {
      console.error('[SyncController.bundle] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to generate sync bundle', 500);
    }
  }

  async bootstrap(c: Context) {
    const rawQuery = c.req.query();
    const parsed = SyncBootstrapQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid bootstrap query parameters', 400, details);
    }

    try {
      const data = await syncService.getBootstrap(parsed.data.page, parsed.data.limit);
      return jsonSuccess(c, data, data.pagination);
    } catch (err) {
      console.error('[SyncController.bootstrap] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to generate sync bootstrap', 500);
    }
  }

  async changes(c: Context) {
    const rawQuery = c.req.query();
    const parsed = SyncChangesQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid changes query parameters', 400, details);
    }

    try {
      const result = await syncService.getChanges(parsed.data.cursor, parsed.data.limit);

      if ('error' in result) {
        if (result.error === 'cursor_expired') {
          return jsonError(c, 'cursor_expired', result.message, 410, undefined, true);
        }
        return jsonError(c, 'invalid_cursor', result.message, 400);
      }

      return jsonSuccess(c, (result as { data: any }).data);
    } catch (err) {
      console.error('[SyncController.changes] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to retrieve changes feed', 500);
    }
  }
}

export const syncController = new SyncController();
