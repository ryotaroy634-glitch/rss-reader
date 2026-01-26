import prisma from '@/lib/db/prisma';
import { fetchSource, generateUrlHash } from './parser';
import { ALL_SOURCES } from './sources';
import { Category, SourceType } from '@/types';

export async function initializeSources(): Promise<void> {
  console.log('Initializing sources...');

  for (const sourceConfig of ALL_SOURCES) {
    const existing = await prisma.source.findUnique({
      where: { url: sourceConfig.url },
    });

    if (!existing) {
      await prisma.source.create({
        data: {
          name: sourceConfig.name,
          url: sourceConfig.url,
          feedUrl: sourceConfig.feedUrl,
          category: sourceConfig.category as Category,
          type: sourceConfig.type as SourceType,
          useScraping: sourceConfig.useScraping ?? false,
        },
      });
      console.log(`Created source: ${sourceConfig.name}`);
    }
  }

  console.log('Sources initialization complete');
}

export async function fetchAllSources(): Promise<{
  total: number;
  success: number;
  failed: number;
  newArticles: number;
}> {
  const sources = await prisma.source.findMany({
    where: { isActive: true },
  });

  let successCount = 0;
  let failedCount = 0;
  let newArticlesTotal = 0;

  for (const source of sources) {
    const sourceConfig = ALL_SOURCES.find((s) => s.url === source.url);
    if (!sourceConfig) continue;

    const result = await fetchSource(sourceConfig);

    await prisma.fetchLog.create({
      data: {
        sourceId: source.id,
        success: result.success,
        message: result.error,
        articles: result.items.length,
        duration: result.duration,
      },
    });

    if (result.success) {
      successCount++;
      let newArticles = 0;

      for (const item of result.items) {
        const urlHash = generateUrlHash(item.url, item.title);

        const existing = await prisma.article.findUnique({
          where: { urlHash },
        });

        if (!existing) {
          await prisma.article.create({
            data: {
              title: item.title,
              url: item.url,
              urlHash,
              summary: item.summary?.substring(0, 1000),
              content: item.content?.substring(0, 10000),
              publishedAt: item.publishedAt,
              sourceId: source.id,
            },
          });
          newArticles++;
        }
      }

      newArticlesTotal += newArticles;

      await prisma.source.update({
        where: { id: source.id },
        data: {
          lastFetched: new Date(),
          lastError: null,
        },
      });

      console.log(`Fetched ${source.name}: ${result.items.length} items, ${newArticles} new`);
    } else {
      failedCount++;

      await prisma.source.update({
        where: { id: source.id },
        data: {
          lastError: result.error,
        },
      });

      console.error(`Failed to fetch ${source.name}: ${result.error}`);
    }
  }

  return {
    total: sources.length,
    success: successCount,
    failed: failedCount,
    newArticles: newArticlesTotal,
  };
}

export async function fetchSingleSource(sourceId: string): Promise<{
  success: boolean;
  newArticles: number;
  error?: string;
}> {
  const source = await prisma.source.findUnique({
    where: { id: sourceId },
  });

  if (!source) {
    return { success: false, newArticles: 0, error: 'Source not found' };
  }

  const sourceConfig = ALL_SOURCES.find((s) => s.url === source.url);
  if (!sourceConfig) {
    return { success: false, newArticles: 0, error: 'Source configuration not found' };
  }

  const result = await fetchSource(sourceConfig);

  await prisma.fetchLog.create({
    data: {
      sourceId: source.id,
      success: result.success,
      message: result.error,
      articles: result.items.length,
      duration: result.duration,
    },
  });

  if (!result.success) {
    await prisma.source.update({
      where: { id: source.id },
      data: { lastError: result.error },
    });
    return { success: false, newArticles: 0, error: result.error };
  }

  let newArticles = 0;

  for (const item of result.items) {
    const urlHash = generateUrlHash(item.url, item.title);

    const existing = await prisma.article.findUnique({
      where: { urlHash },
    });

    if (!existing) {
      await prisma.article.create({
        data: {
          title: item.title,
          url: item.url,
          urlHash,
          summary: item.summary?.substring(0, 1000),
          content: item.content?.substring(0, 10000),
          publishedAt: item.publishedAt,
          sourceId: source.id,
        },
      });
      newArticles++;
    }
  }

  await prisma.source.update({
    where: { id: source.id },
    data: {
      lastFetched: new Date(),
      lastError: null,
    },
  });

  return { success: true, newArticles };
}
