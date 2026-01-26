import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { Category } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);
    const sourceId = searchParams.get('sourceId');
    const category = searchParams.get('category') as Category | null;
    const isRead = searchParams.get('isRead');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};

    if (sourceId) {
      where.sourceId = sourceId;
    }

    if (category) {
      where.source = { category };
    }

    if (isRead !== null && isRead !== '') {
      where.isRead = isRead === 'true';
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
      ];
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        include: {
          source: {
            select: {
              id: true,
              name: true,
              category: true,
            },
          },
        },
        orderBy: [
          { publishedAt: 'desc' },
          { fetchedAt: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.article.count({ where }),
    ]);

    return NextResponse.json({
      data: articles,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}
