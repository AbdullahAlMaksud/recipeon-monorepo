import { mockIngredients, mockSuggestions } from '@/data';

import type { Ingredient, SuggestResponse } from './types';

/**
 * Set EXPO_PUBLIC_API_URL in app/.env to use the real server; leave it unset for mock mode.
 * - iOS simulator: http://localhost:8787
 * - Android emulator: http://10.0.2.2:8787
 * - Physical phone: http://<your-computer-LAN-IP>:8787 (or your deployed URL)
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim();
const BASE_URL = (API_URL ?? '').replace(/\/$/, '');

/** No server configured → run entirely on the bundled mock catalog. */
export const USE_MOCK = !API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError('সার্ভারে সংযোগ করা যায়নি। ইন্টারনেট ও সার্ভার চালু আছে কি না দেখুন।');
  }

  if (!res.ok) {
    throw new ApiError(
      res.status === 429
        ? 'অনেকবার চেষ্টা করেছেন, একটু পরে আবার চেষ্টা করুন।'
        : 'কিছু একটা ভুল হয়েছে, আবার চেষ্টা করুন।',
      res.status,
    );
  }
  return (await res.json()) as T;
}

export const fetchIngredients = async (): Promise<Ingredient[]> => {
  if (USE_MOCK) return mockIngredients();
  const res = await request<Ingredient[] | { success: boolean; data: Ingredient[] }>(
    '/get-all-ingrediants?staple=false&paginate=false',
  );
  return Array.isArray(res) ? res : res.data;
};

export const fetchSuggestions = (items: string[]): Promise<SuggestResponse> =>
  USE_MOCK
    ? mockSuggestions(items)
    : request<SuggestResponse>('/suggest', { method: 'POST', body: JSON.stringify({ items }) });

export const fetchAiRecipes = (): Promise<{ recipes: any[] }> =>
  USE_MOCK ? Promise.resolve({ recipes: [] }) : request<{ recipes: any[] }>('/ai-recipes');
