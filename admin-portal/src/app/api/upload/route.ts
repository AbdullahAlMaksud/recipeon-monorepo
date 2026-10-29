import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'recipe'; // 'recipe' | 'ingredient'
    const id = (formData.get('id') as string) || 'untitled';
    const indexParam = formData.get('index') as string | null;
    const index = Math.max(1, parseInt(indexParam || '1', 10));

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'কোনো ইমেজ ফাইল সিলেক্ট করা হয়নি' },
        { status: 400 }
      );
    }

    // Validate MIME type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { success: false, error: 'শুধুমাত্র ইমেজ ফাইল (PNG, JPG, WEBP, SVG) আপলোড করা যাবে' },
        { status: 400 }
      );
    }

    // Determine extension
    let ext = 'webp';
    const originalName = file.name || '';
    const match = originalName.match(/\.([a-zA-Z0-9]+)$/);
    if (match) {
      ext = match[1].toLowerCase();
      if (ext === 'jpeg') ext = 'jpg';
    } else if (file.type === 'image/png') {
      ext = 'png';
    } else if (file.type === 'image/jpeg') {
      ext = 'jpg';
    }

    const cleanId = id
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/(^-|-$)/g, '') || 'item';

    // Construct canonical path as requested:
    // ingredient: ingredient/{product_id}.{ext}
    // recipe: recipe/{recipe_id}/{recipe_id}-{index}.{ext}
    let filePath = '';
    let imageKey = '';

    if (type === 'ingredient') {
      filePath = `ingredient/${cleanId}.${ext}`;
      imageKey = `/${filePath}`;
    } else {
      filePath = `recipe/${cleanId}/${cleanId}-${index}.${ext}`;
      imageKey = `/${filePath}`;
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Check GitHub configuration
    const githubToken = process.env.GITHUB_TOKEN?.trim();
    const repoOwner = process.env.GITHUB_REPO_OWNER?.trim() || 'AbdullahAlMaksud';
    const repoName = process.env.GITHUB_REPO_NAME?.trim() || 'recipeon-monorepo';
    const branch = process.env.GITHUB_BRANCH?.trim() || 'main';
    const pathPrefix = (process.env.GITHUB_PATH_PREFIX || 'assets').trim().replace(/^\/+|\/+$/g, '');

    const gitHubFilePath = pathPrefix ? `${pathPrefix}/${filePath}` : filePath;

    let previewUrl = '';
    let storageType: 'github' | 'local' = 'local';
    let message = '';

    if (githubToken) {
      // 1. Upload directly to GitHub Contents API
      const githubApiUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${gitHubFilePath}`;
      const base64Content = buffer.toString('base64');

      // Check if file already exists to get its SHA (for update)
      let existingSha: string | undefined;
      try {
        const getRes = await fetch(githubApiUrl, {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: 'application/vnd.github.v3+json',
            'User-Agent': 'RecipeOn-Admin-Portal',
          },
        });
        if (getRes.ok) {
          const getData = await getRes.json();
          existingSha = getData.sha;
        }
      } catch (err: any) {
        console.warn('[GitHub Upload Check] Notice:', err.message);
      }

      // Upload or update file via PUT
      const putRes = await fetch(githubApiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
          'User-Agent': 'RecipeOn-Admin-Portal',
        },
        body: JSON.stringify({
          message: `Upload image: ${gitHubFilePath}`,
          content: base64Content,
          branch,
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => ({}));
        throw new Error(
          errJson.message || `GitHub API error: ${putRes.status} ${putRes.statusText}`
        );
      }

      storageType = 'github';
      previewUrl = `https://raw.githubusercontent.com/${repoOwner}/${repoName}/${branch}/${gitHubFilePath}`;
      message = `ইমেজটি সফলভাবে GitHub রিপোজিটোরি (${repoOwner}/${repoName}/${gitHubFilePath}) এ আপলোড হয়েছে`;
    } else {
      // 2. Fallback: Save to local public/ directory so testing never breaks
      const localFilePath = path.join(process.cwd(), 'public', gitHubFilePath);
      await fs.mkdir(path.dirname(localFilePath), { recursive: true });
      await fs.writeFile(localFilePath, buffer);

      storageType = 'local';
      previewUrl = `/${gitHubFilePath}`;
      message =
        'GitHub Token সেট করা নেই, তাই ইমেজটি সাময়িকভাবে লোকাল স্টোরেজে রাখা হয়েছে। GitHub-এ অটোমেটিক আপলোডের জন্য .env.local এ GITHUB_TOKEN যোগ করুন।';
    }

    return NextResponse.json({
      success: true,
      message,
      imageKey, // What goes to MongoDB (e.g. /recipe/aloo-bhorta/aloo-bhorta-1.webp)
      previewUrl, // Direct displayable URL
      filePath: gitHubFilePath,
      storageType,
    });
  } catch (error: any) {
    console.error('[API upload POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'ইমেজ আপলোড ব্যর্থ হয়েছে' },
      { status: 500 }
    );
  }
}
