import { NextRequest, NextResponse } from 'next/server';
import { getAiRecipesCol } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';


export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const aiCol = await getAiRecipesCol();

    const conditions: any[] = [{ recipeId: id }, { id }];
    if (ObjectId.isValid(id)) {
      conditions.push({ _id: new ObjectId(id) });
    }

    const deleteResult = await aiCol.deleteOne({ $or: conditions });

    if (deleteResult.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'AI রেসিপি পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'AI রেসিপি সফলভাবে ডিলিট করা হয়েছে',
      deletedId: id,
    });
  } catch (error: any) {
    console.error('[API ai-recipes/[id] DELETE] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI রেসিপি ডিলিট করতে ব্যর্থ হয়েছে' },
      { status: 500 }
    );
  }
}
