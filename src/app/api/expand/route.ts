import { NextRequest, NextResponse } from 'next/server';
import { expandNode } from '@/lib/ai';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const { nodeId, relatedTerm, context } = await request.json();

    if (!nodeId || !relatedTerm || !context) {
      return NextResponse.json(
        { error: 'nodeId, relatedTerm, and context are required' },
        { status: 400 }
      );
    }

    // Generate expanded concepts for the related term
    const result = await expandNode(nodeId, relatedTerm, context);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Expand API error:', error);
    return NextResponse.json(
      { error: 'Failed to expand node' },
      { status: 500 }
    );
  }
}
