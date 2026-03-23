import { NextRequest, NextResponse } from 'next/server';
import { fetchAllSources, initializeSources } from '@/lib/feeds/fetcher';
import { isWithinActiveHours, getPacificTimeString } from '@/lib/scheduler/timezone';

export const maxDuration = 300; // 5 minutes max for Vercel Pro/Enterprise
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Verify the request is from Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isWithinActiveHours()) {
    return NextResponse.json({
      message: `Outside active hours (PT ${getPacificTimeString()}), skipping`,
      skipped: true,
    });
  }

  try {
    await initializeSources();
    const result = await fetchAllSources();

    return NextResponse.json({
      message: 'Feed update complete',
      time: getPacificTimeString(),
      ...result,
    });
  } catch (error) {
    console.error('Cron feed update failed:', error);
    return NextResponse.json(
      { error: 'Feed update failed' },
      { status: 500 }
    );
  }
}
