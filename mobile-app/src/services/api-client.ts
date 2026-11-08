import Constants from 'expo-constants';
import { Platform } from 'react-native';

const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL?.trim();

// On Android emulator, 10.0.2.2 points to host machine (where server runs on port 8787)
const LOCAL_EMULATOR_URL = 'http://10.0.2.2:8787';
const LOCAL_HOST_URL = 'http://localhost:8787';
const PROD_URL = 'https://patil-server.vercel.app';

/**
 * Determine dynamic host machine IP in development (works for physical phones over LAN too)
 */
export const getDevHostUrl = (): string => {
  const hostUri = Constants?.expoConfig?.hostUri || Constants?.manifest?.debuggerHost;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:8787`;
    }
  }
  return Platform.OS === 'android' ? LOCAL_EMULATOR_URL : LOCAL_HOST_URL;
};

/**
 * Determine best initial Base URL
 */
const resolveInitialBaseUrl = (): string => {
  if (ENV_API_URL) return ENV_API_URL.replace(/\/$/, '');
  return PROD_URL;
};

export let BASE_URL = resolveInitialBaseUrl();
export const USE_MOCK = false;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly code?: string,
    readonly details?: any,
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
      const code = errData?.error?.code || errData?.code;
      const msg =
        res.status === 429
          ? 'অনেকবার চেষ্টা করেছেন, একটু পরে আবার চেষ্টা করুন।'
          : errData?.error?.message ||
            errData?.message ||
            errData?.error ||
            (res.status === 404
              ? `API লিঙ্ক পাওয়া যায়নি (${res.status})`
              : `সার্ভার সমস্যা হয়েছে (${res.status})`);
      throw new ApiError(msg, res.status, code, errData?.error?.details || errData?.details);
    }

    return (await res.json()) as T;
  } catch (primaryErr: any) {
    // If primary failed with network error or 404/5xx in dev, try dev host / emulator fallbacks only for local dev URLs
    const isLocalBase =
      BASE_URL.includes('localhost') ||
      BASE_URL.includes('127.0.0.1') ||
      BASE_URL.includes('10.0.2.2') ||
      BASE_URL.startsWith('http://192.168.');

    const isRecoverableError =
      !(primaryErr instanceof ApiError) ||
      primaryErr.status === 404 ||
      (typeof primaryErr.status === 'number' && primaryErr.status >= 500);

    const devHostUrl = getDevHostUrl();
    const fallbackCandidates = [
      devHostUrl,
      ...(Platform.OS === 'android' ? [LOCAL_EMULATOR_URL] : []),
      LOCAL_HOST_URL,
    ].filter((url, idx, arr) => url !== BASE_URL && arr.indexOf(url) === idx);

    if (__DEV__ && isLocalBase && isRecoverableError && fallbackCandidates.length > 0) {
      for (const candidateBase of fallbackCandidates) {
        try {
          const fallbackUrl = `${candidateBase}${normalizedPath}`;
          const fallbackRes = await fetchWithTimeout(fallbackUrl, {
            ...options,
            headers,
            timeoutMs: 2500,
          });

          if (fallbackRes.ok) {
            console.log(`[api-client] Switched active BASE_URL from ${BASE_URL} to fallback: ${candidateBase}`);
            BASE_URL = candidateBase;
            return (await fallbackRes.json()) as T;
          }
        } catch {
          // Continue to next fallback candidate
        }
      }
    }

    throw primaryErr;
  }
};

export interface ApiRequestConfig {
  headers?: Record<string, string>;
  timeoutMs?: number;
}

/**
 * Centralized API client object providing standard get/post/put/patch/delete interfaces
 */
export const apiClient = {
  get: async <T = any>(path: string, config?: ApiRequestConfig): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'GET',
      headers: config?.headers,
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },

  post: async <T = any>(
    path: string,
    body?: any,
    config?: ApiRequestConfig,
  ): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'POST',
      headers: config?.headers,
      body: body ? JSON.stringify(body) : undefined,
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },

  put: async <T = any>(
    path: string,
    body?: any,
    config?: ApiRequestConfig,
  ): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'PUT',
      headers: config?.headers,
      body: body ? JSON.stringify(body) : undefined,
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },

  patch: async <T = any>(
    path: string,
    body?: any,
    config?: ApiRequestConfig,
  ): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'PATCH',
      headers: config?.headers,
      body: body ? JSON.stringify(body) : undefined,
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },

  delete: async <T = any>(path: string, config?: ApiRequestConfig): Promise<{ data: T }> => {
    const data = await executeRequest<T>(path, {
      method: 'DELETE',
      headers: config?.headers,
      timeoutMs: config?.timeoutMs,
    });
    return { data };
  },
};

