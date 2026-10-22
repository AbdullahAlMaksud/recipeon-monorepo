import { Platform } from 'react-native';

const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL?.trim();

// On Android emulator, 10.0.2.2 points to host machine (where server runs on port 8787)
const LOCAL_EMULATOR_URL = 'http://10.0.2.2:8787';
const LOCAL_HOST_URL = 'http://localhost:8787';
const PROD_URL = 'https://patil-server.vercel.app';

/**
 * Determine best initial Base URL
 */
const resolveInitialBaseUrl = (): string => {
  if (ENV_API_URL) return ENV_API_URL.replace(/\/$/, '');
  return PROD_URL;
};

export let BASE_URL = resolveInitialBaseUrl();
export const USE_MOCK = !ENV_API_URL && false;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

/**
 * Native fetch with timeout via AbortController
 */
const fetchWithTimeout = async (url: string, options: RequestOptions = {}): Promise<Response> => {
  const { timeoutMs = 12000, ...fetchOptions } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return res;
  } finally {
    clearTimeout(id);
  }
};

/**
 * Resilient request helper with local emulator / local host fallback
 */
const executeRequest = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const primaryUrl = `${BASE_URL}${normalizedPath}`;

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  try {
    const res = await fetchWithTimeout(primaryUrl, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      const msg =
        res.status === 429
          ? 'অনেকবার চেষ্টা করেছেন, একটু পরে আবার চেষ্টা করুন।'
          : errData?.message || errData?.error || 'সার্ভার সমস্যা হয়েছে।';
      throw new ApiError(msg, res.status);
    }

    return (await res.json()) as T;
  } catch (primaryErr) {
    // If primary failed with network error and we are on Android in dev, try local emulator URL
    const fallbackBase =
      Platform.OS === 'android'
        ? LOCAL_EMULATOR_URL
        : Platform.OS === 'web'
          ? LOCAL_HOST_URL
          : PROD_URL;

    if (__DEV__ && BASE_URL !== fallbackBase) {
      try {
        const fallbackUrl = `${fallbackBase}${normalizedPath}`;
        const fallbackRes = await fetchWithTimeout(fallbackUrl, {
          ...options,
          headers,
          timeoutMs: 4000,
        });

        if (fallbackRes.ok) {
          // Switch active base URL to working fallback
          BASE_URL = fallbackBase;
          return (await fallbackRes.json()) as T;
        }
      } catch {
        // Fallback also failed, re-throw primary
      }
    }

    throw primaryErr;
  }
};

/**
 * Centralized API client object providing standard get/post interfaces
 */
export const apiClient = {
  get: async <T = any>(path: string, config?: { timeoutMs?: number }): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'GET',
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },

  post: async <T = any>(
    path: string,
    body?: any,
    config?: { timeoutMs?: number },
  ): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },
};
