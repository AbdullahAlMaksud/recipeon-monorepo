import { NextRequest, NextResponse } from 'next/server';
import { getIngredientsCol, recordSyncChange, buildIdFilter } from '@/lib/mongodb';


export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const col = await getIngredientsCol();
    const doc = await col.findOne(buildIdFilter(id));

    if (!doc) {
      return NextResponse.json(
        { success: false, error: 'উপকরণ পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...doc,
        _id: String(doc._id),
        id: doc.slug || doc.id || String(doc._id),
      },
    });
  } catch (error: any) {
    console.error('[API ingredients/[id] GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch ingredient' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const col = await getIngredientsCol();
    const filter = buildIdFilter(id);

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'উপকরণ পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    const now = new Date();
    const updateFields: Record<string, any> = {
      updatedAt: now,
    };

    if (body.nameBn !== undefined) updateFields.nameBn = body.nameBn.trim();
    if (body.nameEn !== undefined) updateFields.nameEn = body.nameEn.trim();
    if (body.slug !== undefined && body.slug.trim()) updateFields.slug = body.slug.trim().toLowerCase();
    if (body.category !== undefined) updateFields.category = body.category.trim().toLowerCase();
    if (body.emoji !== undefined) updateFields.emoji = body.emoji;
    if (body.image !== undefined) updateFields.image = body.image.trim();
    if (body.staple !== undefined) updateFields.staple = Boolean(body.staple);

    const result = await col.findOneAndUpdate(
      filter,
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    const updatedDoc = result || (await col.findOne(filter));
    const entityId = updatedDoc?.slug || updatedDoc?.id || id;

    // Record sync change
    await recordSyncChange('ingredient', entityId, 'update', {
      ...updatedDoc,
      _id: String(updatedDoc?._id),
    });

    return NextResponse.json({
      success: true,
      message: 'উপকরণ সফলভাবে আপডেট করা হয়েছে',
      data: {
        ...updatedDoc,
        _id: String(updatedDoc?._id),
      },
    });
  } catch (error: any) {
    console.error('[API ingredients/[id] PUT] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update ingredient' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const col = await getIngredientsCol();
    const filter = buildIdFilter(id);

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'উপকরণ পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    const entityId = existing.slug || existing.id || id;
    await col.deleteOne(filter);

    // Record deletion for sync
    await recordSyncChange('ingredient', entityId, 'delete');

    return NextResponse.json({
      success: true,
      message: 'উপকরণ সফলভাবে ডিলিট করা হয়েছে',
      deletedId: entityId,
    });
  } catch (error: any) {
    console.error('[API ingredients/[id] DELETE] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete ingredient' },
      { status: 500 }
    );
  }
}
