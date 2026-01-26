import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function GET() {
  try {
    const [
      totalArticles,
      unreadArticles,
      totalSources,
      activeSources,
      recentLogs,
      categoryStats,
    ] = await Promise.all([
      prisma.article.count(),
      prisma.article.count({ where: { isRead: false } }),
      prisma.source.count(),
      prisma.source.count({ where: { isActive: true } }),
      prisma.fetchLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          // Note: we don't have a relation defined, so we'll fetch separately
        },
      }),
      prisma.article.groupBy({
        by: ['sourceId'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    const sourcesById = await prisma.source.findMany({
      select: { id: true, name: true, category: true },
    });

    const sourceMap = new Map(sourcesById.map((s) => [s.id, s]));

    const topSourcesWithDetails = categoryStats.map((stat) => ({
      ...stat,
      source: sourceMap.get(stat.sourceId),
    }));

    const categoryCounts = await prisma.source.groupBy({
      by: ['category'],
      _count: { id: true },
    });

    return NextResponse.json({
      articles: {
        total: totalArticles,
        unread: unreadArticles,
      },
      sources: {
        total: totalSources,
        active: activeSources,
      },
      recentFetches: recentLogs,
      topSources: topSourcesWithDetails,
      categoryCounts,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
