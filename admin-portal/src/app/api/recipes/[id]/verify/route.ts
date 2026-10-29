import { NextRequest, NextResponse } from 'next/server';
import { getRecipesCol, recordSyncChange, buildIdFilter } from '@/lib/mongodb';


export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const col = await getRecipesCol();
    const filter = buildIdFilter(id);

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'রেসিপি পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    // If isVerified is provided in body, use it; otherwise toggle current value
    const newVerified = typeof body.isVerified === 'boolean'
      ? body.isVerified
      : !existing.isVerified;

    const now = new Date();
    await col.updateOne(
      filter,
      { $set: { isVerified: newVerified, updatedAt: now } }
    );

    const entityId = existing.slug || existing.id || id;
    await recordSyncChange('recipe', entityId, 'update', {
      isVerified: newVerified,
      updatedAt: now,
    });

    return NextResponse.json({
      success: true,
      message: newVerified ? 'রেসিপি ভেরিফাই করা হয়েছে' : 'রেসিপির ভেরিফিকেশন সরানো হয়েছে',
      isVerified: newVerified,
    });
  } catch (error: any) {
    console.error('[API recipes/[id]/verify PATCH] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'ভেরিফিকেশন আপডেট করতে ব্যর্থ হয়েছে' },
      { status: 500 }
    );
  }
}
