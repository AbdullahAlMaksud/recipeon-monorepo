import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const MIME_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  gif: 'image/gif',
  avif: 'image/avif',
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    if (!pathSegments || pathSegments.length === 0) {
      return new NextResponse('Image path required', { status: 400 });
    }

    const subPath = pathSegments.join('/');
    const ext = subPath.split('.').pop()?.toLowerCase() || 'webp';
    const fallbackMime = MIME_TYPES[ext] || 'image/webp';

    // 1. Determine upstream base URL from ENV
    const rawBaseUrl = (
      process.env.NEXT_PUBLIC_IMAGE_BASE_URL ||
      process.env.IMAGE_BASE_URL ||
      'https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main/assets'
    ).replace(/\/+$/, '');

    // Normalize URL joining
    let targetUrl = `${rawBaseUrl}/${subPath.replace(/^\/+/, '')}`;
    if (rawBaseUrl.endsWith('/assets') && subPath.startsWith('assets/')) {
      targetUrl = `${rawBaseUrl}/${subPath.slice(7)}`;
    }

    const githubToken = process.env.GITHUB_TOKEN?.trim();

    // 2. Fetch from GitHub Raw or Remote Base URL
    try {
      const headers: Record<string, string> = {
        'User-Agent': 'RecipeOn-Admin-Portal-Image-Proxy',
      };
      if (githubToken && targetUrl.includes('raw.githubusercontent.com')) {
        headers['Authorization'] = `Bearer ${githubToken}`;
      }

      const res = await fetch(targetUrl, {
        headers,
        next: { revalidate: 3600 },
      });

      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        const contentType = res.headers.get('content-type') || fallbackMime;

        return new NextResponse(arrayBuffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
          },
        });
      } else if (res.status === 404 && githubToken && targetUrl.includes('githubusercontent.com')) {
        // Direct GitHub Contents API fallback (instant zero-delay consistency)
        const repoOwner = process.env.GITHUB_REPO_OWNER || 'AbdullahAlMaksud';
        const repoName = process.env.GITHUB_REPO_NAME || 'recipeon-monorepo';
        const pathPrefix = (process.env.GITHUB_PATH_PREFIX || 'assets').replace(/^\/+|\/+$/g, '');
        const cleanSub = subPath.startsWith('assets/') ? subPath.slice(7) : subPath;
        const apiPath = pathPrefix ? `${pathPrefix}/${cleanSub}` : cleanSub;

        const contentsUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${apiPath}`;
        const apiRes = await fetch(contentsUrl, {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: 'application/vnd.github.v3+json',
            'User-Agent': 'RecipeOn-Admin-Portal-Image-Proxy',
          },
        });

        if (apiRes.ok) {
          const apiJson = await apiRes.json();
          if (apiJson.content && apiJson.encoding === 'base64') {
            const buf = Buffer.from(apiJson.content, 'base64');
            return new NextResponse(buf, {
              status: 200,
              headers: {
                'Content-Type': fallbackMime,
                'Cache-Control': 'public, max-age=86400',
              },
            });
          }
        }
      }
    } catch (fetchErr: any) {
      console.warn('[Image Proxy Remote Fetch Notice]:', fetchErr.message);
    }

    // 3. Fallback: Check local filesystem public/ directory
    try {
      const candidatePaths = [
        path.join(process.cwd(), 'public', subPath),
        path.join(process.cwd(), 'public', 'assets', subPath),
      ];

      for (const localPath of candidatePaths) {
        try {
          const fileBuffer = await fs.readFile(/*turbopackIgnore: true*/ localPath);
          return new NextResponse(fileBuffer, {
            status: 200,
            headers: {
              'Content-Type': fallbackMime,
              'Cache-Control': 'public, max-age=3600',
            },
          });
        } catch {
          // Continue to next candidate
        }
      }
    } catch {
      // Ignore filesystem check failure
    }

    return new NextResponse('Image not found', { status: 404 });
  } catch (error: any) {
    console.error('[Image Proxy Error]:', error);
    return new NextResponse(error.message || 'Error proxying image', { status: 500 });
  }
}
