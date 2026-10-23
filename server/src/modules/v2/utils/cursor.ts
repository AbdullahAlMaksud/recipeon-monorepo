export interface DecodedCursor {
  seq: number;
  v: number;
  t?: number;
}

export interface CursorDecodeResult {
  valid: boolean;
  cursor: DecodedCursor;
  isExpired?: boolean;
  error?: string;
}

// 30 days retention window for sync cursors
export const MAX_CURSOR_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function encodeCursor(seq: number, timestamp?: number): string {
  const payload = {
    seq: Math.max(0, Math.floor(seq)),
    v: 2,
    t: timestamp ?? Date.now(),
  };
  return Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
}

export function decodeCursor(cursorStr?: string | null): CursorDecodeResult {
  if (!cursorStr || cursorStr.trim() === '' || cursorStr === '0') {
    return { valid: true, cursor: { seq: 0, v: 2 } };
  }

  try {
    const raw = Buffer.from(cursorStr.trim(), 'base64url').toString('utf-8');
    const parsed = JSON.parse(raw);

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.seq !== 'number' ||
      !Number.isFinite(parsed.seq) ||
      parsed.seq < 0
    ) {
      return {
        valid: false,
        cursor: { seq: 0, v: 0 },
        error: 'Malformed cursor payload: "seq" must be a non-negative number',
      };
    }

    const seq = Math.floor(parsed.seq);
    const v = typeof parsed.v === 'number' ? parsed.v : 1;
    const t = typeof parsed.t === 'number' ? parsed.t : undefined;

    // Check expiration: explicit flag or age greater than MAX_CURSOR_AGE_MS
    if (parsed.expired === true || (t && Date.now() - t > MAX_CURSOR_AGE_MS)) {
      return {
        valid: false,
        isExpired: true,
        cursor: { seq, v, t },
        error: 'Cursor has expired. A fresh bootstrap sync is required.',
      };
    }

    return { valid: true, cursor: { seq, v, t } };
  } catch {
    return {
      valid: false,
      cursor: { seq: 0, v: 0 },
      error: 'Invalid cursor encoding: cursor must be a valid base64url string',
    };
  }
}
