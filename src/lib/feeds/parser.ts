import Parser from 'rss-parser';
import * as cheerio from 'cheerio';
import crypto from 'crypto';
import { FeedItem, FetchResult, SourceConfig } from '@/types';
import logger from '@/lib/logger';

const rssParser = new Parser({
  timeout: 30000,
  headers: {
    'User-Agent': 'RSS Reader Bot/1.0',
    'Accept': 'application/rss+xml, application/xml, text/xml, */*',
  },
  customFields: {
    item: [
      ['content:encoded', 'contentEncoded'],
      ['description', 'description'],
    ],
  },
});

export function generateUrlHash(url: string, title: string): string {
  const normalized = `${url.toLowerCase().trim()}|${title.toLowerCase().trim()}`;
  return crypto.createHash('sha256').update(normalized).digest('hex').substring(0, 32);
}

export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      logger.debug(`Fetch attempt ${attempt + 1}/${maxRetries}`, { url });

      const response = await fetch(url, {
        ...options,
        headers: {
          'User-Agent': 'RSS Reader Bot/1.0',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          ...options.headers,
        },
      });

      if (response.ok) {
        logger.debug('Fetch successful', { url, status: response.status });
        return response;
      }

      if (response.status === 404) {
        logger.warn('Resource not found', { url, status: 404 });
        throw new Error(`Resource not found: ${url}`);
      }

      lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
      logger.warn('Fetch failed with HTTP error', { url, status: response.status, attempt: attempt + 1 });
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      logger.warn('Fetch failed with exception', { url, error: lastError.message, attempt: attempt + 1 });
    }

    if (attempt < maxRetries - 1) {
      const delay = Math.pow(2, attempt) * 1000;
      logger.debug(`Retrying in ${delay}ms`, { url, attempt: attempt + 1 });
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  logger.error('All fetch attempts failed', { url, maxRetries, error: lastError?.message });
  throw lastError || new Error('Failed to fetch after retries');
}

export async function fetchRssFeed(source: SourceConfig): Promise<FetchResult> {
  const startTime = Date.now();

  if (!source.feedUrl) {
    return {
      success: false,
      items: [],
      error: 'No feed URL provided',
      duration: Date.now() - startTime,
    };
  }

  try {
    const feed = await rssParser.parseURL(source.feedUrl);
    const items: FeedItem[] = feed.items.map((item) => ({
      title: item.title || 'Untitled',
      url: item.link || '',
      summary: item.contentSnippet || item.description || item.contentEncoded || '',
      content: item.contentEncoded || item.content || '',
      publishedAt: item.pubDate ? new Date(item.pubDate) : undefined,
    })).filter((item) => item.url);

    return {
      success: true,
      items,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      items: [],
      error: `RSS parsing failed: ${errorMessage}`,
      duration: Date.now() - startTime,
    };
  }
}

export async function fetchWithScraping(source: SourceConfig): Promise<FetchResult> {
  const startTime = Date.now();

  if (!source.scrapingConfig) {
    return {
      success: false,
      items: [],
      error: 'No scraping configuration provided',
      duration: Date.now() - startTime,
    };
  }

  try {
    const response = await fetchWithRetry(source.url);
    const html = await response.text();
    const $ = cheerio.load(html);
    const config = source.scrapingConfig;
    const items: FeedItem[] = [];

    $(config.articleSelector).each((_, element) => {
      const $el = $(element);
      const titleEl = $el.find(config.titleSelector).first();
      const linkEl = $el.find(config.linkSelector).first();
      const summaryEl = config.summarySelector
        ? $el.find(config.summarySelector).first()
        : null;
      const dateEl = config.dateSelector
        ? $el.find(config.dateSelector).first()
        : null;

      let title = titleEl.text().trim();
      let url = linkEl.attr('href') || '';
      const summary = summaryEl?.text().trim() || '';
      const dateStr = dateEl?.text().trim() || dateEl?.attr('datetime') || '';

      if (!title && linkEl.text()) {
        title = linkEl.text().trim();
      }

      if (url && !url.startsWith('http')) {
        const baseUrl = config.baseUrl || new URL(source.url).origin;
        url = new URL(url, baseUrl).href;
      }

      if (title && url) {
        let publishedAt: Date | undefined;
        if (dateStr) {
          const parsed = new Date(dateStr);
          if (!isNaN(parsed.getTime())) {
            publishedAt = parsed;
          }
        }

        items.push({
          title,
          url,
          summary: summary.substring(0, 500),
          publishedAt,
        });
      }
    });

    if (items.length === 0) {
      return {
        success: false,
        items: [],
        error: 'No articles found with scraping selectors',
        duration: Date.now() - startTime,
      };
    }

    return {
      success: true,
      items,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      items: [],
      error: `Scraping failed: ${errorMessage}`,
      duration: Date.now() - startTime,
    };
  }
}

export async function fetchSource(source: SourceConfig): Promise<FetchResult> {
  if (source.feedUrl && !source.useScraping) {
    const rssResult = await fetchRssFeed(source);
    if (rssResult.success && rssResult.items.length > 0) {
      return rssResult;
    }

    if (source.scrapingConfig) {
      logger.info(`RSS failed for ${source.name}, falling back to scraping`, {
        source: source.name,
        rssError: rssResult.error,
      });
      return fetchWithScraping(source);
    }

    return rssResult;
  }

  if (source.feedUrl) {
    const rssResult = await fetchRssFeed(source);
    if (rssResult.success && rssResult.items.length > 0) {
      return rssResult;
    }
  }

  if (source.scrapingConfig) {
    return fetchWithScraping(source);
  }

  return {
    success: false,
    items: [],
    error: 'No valid fetch method available',
    duration: 0,
  };
}
