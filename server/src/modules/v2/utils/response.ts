import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { V2ErrorResponse, V2Pagination, V2SuccessResponse } from '../types';

export function jsonSuccess<T>(
  c: Context,
  data: T,
  pagination?: V2Pagination,
  status: ContentfulStatusCode = 200,
) {
  const body: V2SuccessResponse<T> = {
    success: true,
    data,
    ...(pagination ? { pagination } : {}),
  };
  return c.json(body, status);
}

export function jsonError(
  c: Context,
  code: string,
  message: string,
  status: ContentfulStatusCode = 400,
  details?: Array<{ field?: string; message: string }>,
  requiresBootstrap?: boolean,
) {
  const body: V2ErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
      ...(requiresBootstrap !== undefined ? { requiresBootstrap } : {}),
    },
  };
  return c.json(body, status);
}
