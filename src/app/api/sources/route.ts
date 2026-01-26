import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { initializeSources } from '@/lib/feeds/fetcher';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');

    const where: Record<string, unknown> = {};

    if (category) {
      where.category = category;
    }

    const sources = await prisma.source.findMany({
      where,
      include: {
        _count: {
          select: { articles: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const sourcesWithStats = await Promise.all(
      sources.map(async (source) => {
        const unreadCount = await prisma.article.count({
          where: {
            sourceId: source.id,
            isRead: false,
          },
        });

        return {
          ...source,
          articleCount: source._count.articles,
          unreadCount,
        };
      })
    );

    return NextResponse.json(sourcesWithStats);
  } catch (error) {
    console.error('Error fetching sources:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sources' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    await initializeSources();
    return NextResponse.json({ message: 'Sources initialized' });
  } catch (error) {
    console.error('Error initializing sources:', error);
    return NextResponse.json(
      { error: 'Failed to initialize sources' },
      { status: 500 }
    );
  }
}
