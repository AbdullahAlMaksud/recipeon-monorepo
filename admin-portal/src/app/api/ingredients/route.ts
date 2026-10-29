import { NextRequest, NextResponse } from 'next/server';
import { getIngredientsCol, recordSyncChange } from '@/lib/mongodb';


export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || searchParams.get('q') || '').trim();
    const category = (searchParams.get('category') || '').trim();
    const staple = searchParams.get('staple'); // 'true', 'false', null
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get('limit') || '30', 10)));
    const sortBy = searchParams.get('sortBy') || 'nameBn';
    const sortOrder = searchParams.get('order') === 'desc' ? -1 : 1;

    const col = await getIngredientsCol();
    const filter: Record<string, any> = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { nameBn: { $regex: regex } },
        { nameEn: { $regex: regex } },
        { slug: { $regex: regex } },
      ];
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (staple === 'true') {
      filter.$or = [{ staple: true }, { category: 'staple' }];
    } else if (staple === 'false') {
      filter.staple = { $ne: true };
      filter.category = { $ne: 'staple' };
    }

    const sortOptions: Record<string, 1 | -1> = {};
    if (sortBy === 'nameEn') {
      sortOptions.nameEn = sortOrder;
    } else if (sortBy === 'category') {
      sortOptions.category = sortOrder;
      sortOptions.nameBn = 1;
    } else {
      sortOptions.nameBn = sortOrder;
    }

    const skip = (page - 1) * limit;
    const [docs, total, categories] = await Promise.all([
      col.find(filter).sort(sortOptions).skip(skip).limit(limit).toArray(),
      col.countDocuments(filter),
      col.distinct('category'),
    ]);

    const items = docs.map((doc: any) => ({
      ...doc,
      _id: String(doc._id),
      id: doc.slug || doc.id || String(doc._id),
      staple: Boolean(doc.staple || doc.category === 'staple'),
    }));

    return NextResponse.json({
      success: true,
      data: items,
      categories: categories.filter(Boolean),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    });
  } catch (error: any) {
    console.error('[API ingredients GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch ingredients' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.nameBn || !body.nameBn.trim()) {
      return NextResponse.json(
        { success: false, error: 'উপকরণের বাংলা নাম (nameBn) আবশ্যক' },
        { status: 400 }
      );
    }

    const col = await getIngredientsCol();

    // Generate slug if not provided
    let slug = (body.slug || '').trim().toLowerCase();
    if (!slug) {
      const latinPart = (body.nameEn || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      slug = latinPart || `ing-${Date.now().toString(36)}`;
    }

    // Check existing
    const existing = await col.findOne({ slug });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Slug "${slug}" ইতিমধ্যেই ব্যবহৃত হয়েছে। অনুগ্রহ করে অন্য slug দিন।` },
        { status: 409 }
      );
    }

    const now = new Date();
    const newDoc = {
      slug,
      id: slug,
      nameBn: body.nameBn.trim(),
      nameEn: (body.nameEn || '').trim(),
      category: (body.category || 'other').trim().toLowerCase(),
      emoji: body.emoji || '🌿',
      image: (body.image || '').trim(),
      staple: Boolean(body.staple),
      createdAt: now,
      updatedAt: now,
    };

    const insertResult = await col.insertOne(newDoc);
    const createdId = slug;

    // Record sync change
    await recordSyncChange('ingredient', createdId, 'create', {
      ...newDoc,
      _id: String(insertResult.insertedId),
    });

    return NextResponse.json({
      success: true,
      message: 'উপকরণ সফলভাবে যুক্ত করা হয়েছে',
      data: {
        ...newDoc,
        _id: String(insertResult.insertedId),
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('[API ingredients POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create ingredient' },
      { status: 500 }
    );
  }
}
