export type Category = 'NEWS_MEDIA' | 'TECH_COMPANY' | 'SEMICONDUCTOR';
export type SourceType = 'RSS' | 'ATOM' | 'SCRAPING';

export interface SourceConfig {
  name: string;
  url: string;
  feedUrl?: string;
  category: Category;
  type: SourceType;
  useScraping?: boolean;
  scrapingConfig?: ScrapingConfig;
}

export interface ScrapingConfig {
  articleSelector: string;
  titleSelector: string;
  linkSelector: string;
  summarySelector?: string;
  dateSelector?: string;
  baseUrl?: string;
}

export interface FeedItem {
  title: string;
  url: string;
  summary?: string;
  content?: string;
  publishedAt?: Date;
}

export interface FetchResult {
  success: boolean;
  items: FeedItem[];
  error?: string;
  duration: number;
}

export interface ArticleFilter {
  sourceId?: string;
  category?: Category;
  isRead?: boolean;
  search?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
