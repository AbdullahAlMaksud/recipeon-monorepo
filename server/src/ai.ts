import { GoogleGenAI, Type } from '@google/genai';
import { AiOutputSchema, type AiOutput, type Ingredient } from './schema';
import type { Candidate } from './match';

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.7-flash',
].filter(Boolean) as string[];
const MODELS = [...new Set(CANDIDATE_MODELS)];
const TIMEOUT_MS = 25_000;

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export const aiEnabled = (): boolean => Boolean(process.env.GEMINI_API_KEY);

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    rankedRecipes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          recipeId: { type: Type.STRING },
          reasonBn: { type: Type.STRING },
        },
        required: ['recipeId', 'reasonBn'],
      },
    },
    ideas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nameBn: { type: Type.STRING },
          nameEn: { type: Type.STRING },
          descriptionBn: { type: Type.STRING },
          cookTimeMin: { type: Type.INTEGER },
          servings: { type: Type.INTEGER },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nameBn: { type: Type.STRING },
                qtyBn: { type: Type.STRING },
                status: { type: Type.STRING, enum: ['have', 'missing', 'staple'] },
              },
              required: ['nameBn', 'qtyBn', 'status'],
            },
          },
          stepsBn: { type: Type.ARRAY, items: { type: Type.STRING } },
          tipsBn: { type: Type.STRING },
        },
        required: [
          'nameBn',
          'nameEn',
          'descriptionBn',
          'cookTimeMin',
          'servings',
          'ingredients',
          'stepsBn',
        ],
      },
    },
  },
  required: ['rankedRecipes', 'ideas'],
};

const SYSTEM_INSTRUCTION = `You are a home-cooking assistant for Bangladeshi and Bengali kitchens.
Write all user-facing text in natural Bangla (বাংলা). Be practical, concise and safe.
Hard rules:
- Never invent URLs, image links or video links.
- Only suggest well-known, real Bengali / Bangladeshi home dishes.
- Use only the ingredients the user selected plus the pantry staples listed. Anything else is "missing".
- Give safe cooking guidance (cook meat, chicken, fish and eggs fully; no unsafe food handling).
- Output must match the JSON schema exactly.`;

function buildPrompt(selected: Ingredient[], staples: Ingredient[], candidates: Candidate[]): string {
  const sel = selected.map((i) => `${i.nameBn} (${i.nameEn})`).join(', ');
  const stp = staples.map((i) => i.nameBn).join(', ');
  const cands = candidates.map((c) => ({
    recipeId: c.recipe.id,
    name: c.recipe.nameBn,
    matchPercent: c.matchPercent,
    missingIngredients: c.missingIds,
  }));

  return `User's selected ingredients: ${sel}
Pantry staples assumed available: ${stp}

Candidate catalog recipes (already matched by our rule engine):
${JSON.stringify(cands, null, 2)}

Tasks:
1) rankedRecipes: pick up to 6 recipeIds, ONLY from the candidate list above, best first. Prefer dishes that can be cooked now with a good variety (don't return six near-identical dishes). For each give reasonBn: one short Bangla sentence on why it fits.
2) ideas: up to 2 additional real Bengali dishes cookable mostly from the selected ingredients + staples that are NOT already in the candidate list. Give a full recipe: ingredients with qtyBn and status (have = from the user's selected list, staple = pantry staple, missing = anything else), 4-8 clear stepsBn, cookTimeMin, servings. If nothing good exists, return an empty array.`;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`AI timeout after ${ms}ms`)), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/**
 * Asks the model to re-rank catalog candidates and optionally propose a couple
 * of extra dishes. Returns null on any failure so callers fall back to the
 * rule-based result.
 */
export async function aiRefine(
  selected: Ingredient[],
  staples: Ingredient[],
  candidates: Candidate[],
): Promise<AiOutput | null> {
  const ai = getClient();
  if (!ai) return null;

  const prompt = buildPrompt(selected, staples, candidates);

  for (const model of MODELS) {
    try {
      const res = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema,
            temperature: 0.4,
          },
        }),
        TIMEOUT_MS,
      );

      const text = res.text;
      if (!text) continue;

      const parsed = AiOutputSchema.safeParse(JSON.parse(text));
      if (!parsed.success) {
        console.error('[ai] schema validation failed', parsed.error.issues.slice(0, 3));
        continue;
      }
      return parsed.data;
    } catch (err) {
      console.warn(`[ai] Model ${model} failed, trying fallback:`, err instanceof Error ? err.message : err);
    }
  }

  return null;
}
