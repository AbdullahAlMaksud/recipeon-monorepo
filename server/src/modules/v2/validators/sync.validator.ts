import { z } from 'zod';

export const SyncBootstrapQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10) || 1) : undefined)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, Math.min(200, parseInt(val, 10) || 50)) : undefined)),
});

export type SyncBootstrapQuery = z.infer<typeof SyncBootstrapQuerySchema>;

export const SyncChangesQuerySchema = z.object({
  cursor: z.string().trim().optional(),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, Math.min(200, parseInt(val, 10) || 50)) : 50)),
});

export type SyncChangesQuery = z.infer<typeof SyncChangesQuerySchema>;

export const SyncBundleQuerySchema = z.object({
  updatedSince: z.string().trim().optional(),
  schemaVersion: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined)),
});

export type SyncBundleQuery = z.infer<typeof SyncBundleQuerySchema>;
