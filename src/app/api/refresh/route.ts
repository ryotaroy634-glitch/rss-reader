import { NextRequest, NextResponse } from 'next/server';
import { fetchAllSources, fetchSingleSource, initializeSources } from '@/lib/feeds/fetcher';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const sourceId = body.sourceId;

    await initializeSources();

    if (sourceId) {
      const result = await fetchSingleSource(sourceId);
      return NextResponse.json({
        message: result.success ? 'Source refreshed' : 'Source refresh failed',
        ...result,
      });
    }

    const result = await fetchAllSources();
    return NextResponse.json({
      message: 'All sources refreshed',
      ...result,
    });
  } catch (error) {
    console.error('Error refreshing feeds:', error);
    return NextResponse.json(
      { error: 'Failed to refresh feeds' },
      { status: 500 }
    );
  }
}
