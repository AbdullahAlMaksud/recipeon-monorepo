import { describe, expect, it } from 'bun:test';
import {
  getImageBaseUrl,
  isValidImageKey,
  keyToLocalFilename,
  resolveImageUrl,
} from '@/services/image.service';

describe('GitHub Image Architecture & Resolver', () => {
  it('validates standard relative image keys correctly', () => {
    expect(isValidImageKey('/image/egg/egg.png')).toBe(true);
    expect(isValidImageKey('image/vegetable/potato.png')).toBe(true);
    expect(isValidImageKey('/image/recipe/dimer-jhol.png')).toBe(true);
    expect(isValidImageKey('/image/fish/hilsa.jpg')).toBe(true);
    expect(isValidImageKey('/image/category/meat.webp')).toBe(true);
  });

  it('rejects protocol URLs, path traversal, query strings, and fragments', () => {
    // Protocol URLs
    expect(isValidImageKey('http://evil.com/egg.png')).toBe(false);
    expect(isValidImageKey('https://evil.com/egg.png')).toBe(false);
    expect(isValidImageKey('//evil.com/egg.png')).toBe(false);
    expect(isValidImageKey('file:///etc/passwd')).toBe(false);
    expect(isValidImageKey('javascript:alert(1)')).toBe(false);

    // Path traversal
    expect(isValidImageKey('/image/../../etc/passwd')).toBe(false);
    expect(isValidImageKey('/image/..\\windows')).toBe(false);

    // Query strings and fragments
    expect(isValidImageKey('/image/egg/egg.png?token=secret')).toBe(false);
    expect(isValidImageKey('/image/egg/egg.png#fragment')).toBe(false);

    // Non-string or empty
    expect(isValidImageKey('')).toBe(false);
    expect(isValidImageKey(null)).toBe(false);
    expect(isValidImageKey(undefined)).toBe(false);
  });

  it('resolves image keys to full remote URLs using base URL', () => {
    const baseUrl = getImageBaseUrl();
    expect(resolveImageUrl('/image/egg/egg.png')).toBe(`${baseUrl}/image/egg/egg.png`);
    expect(resolveImageUrl('image/recipe/egg-curry.png')).toBe(
      `${baseUrl}/image/recipe/egg-curry.png`,
    );
  });

  it('generates safe sanitized local filenames for keys', () => {
    expect(keyToLocalFilename('/image/egg/egg.png')).toBe('image_egg_egg.png');
    expect(keyToLocalFilename('/image/recipe/dimer-jhol.png')).toBe(
      'image_recipe_dimer-jhol.png',
    );
  });

  it('resolves recipe cover URLs prioritizing Unsplash and filtering /OWNER/ placeholders', async () => {
    const { getRecipeCoverUrls, getIngredientPhotoUrl } = await import('@/services/image.service');

    const result = getRecipeCoverUrls(
      'https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/recipe/aloo-bhorta.png',
      [
        'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800',
        'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800',
      ],
    );

    expect(result.primary).toBe('https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800');
    expect(result.all.length).toBe(2);
    expect(result.all[0]).not.toContain('/OWNER/');

    // Test ingredient photo resolution with Unsplash curation
    const potatoPhoto = getIngredientPhotoUrl('potato', '/image/vegetable/potato.png');
    expect(potatoPhoto).toContain('images.unsplash.com');

    // Test broken /OWNER/ fallback
    const brokenPhoto = getIngredientPhotoUrl('unknown-item', 'https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/baking/agar-agar.png');
    expect(brokenPhoto).toBe('');
  });
});
