'use client';

import { formatDistanceToNow } from 'date-fns';

interface Article {
  id: string;
  title: string;
  url: string;
  summary?: string | null;
  publishedAt?: string | null;
  isRead: boolean;
  source: {
    id: string;
    name: string;
    category: string;
  };
}

interface ArticleCardProps {
  article: Article;
  onMarkRead: (id: string, isRead: boolean) => void;
}

const categoryColors: Record<string, string> = {
  NEWS_MEDIA: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  TECH_COMPANY: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  SEMICONDUCTOR: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
};

const categoryLabels: Record<string, string> = {
  NEWS_MEDIA: 'News Media',
  TECH_COMPANY: 'Tech Company',
  SEMICONDUCTOR: 'Semiconductor',
};

export default function ArticleCard({ article, onMarkRead }: ArticleCardProps) {
  const publishedDate = article.publishedAt
    ? new Date(article.publishedAt)
    : null;

  const timeAgo = publishedDate
    ? formatDistanceToNow(publishedDate, { addSuffix: true })
    : 'Unknown date';

  return (
    <article
      className={`p-4 border rounded-lg transition-colors ${
        article.isRead
          ? 'bg-gray-50 dark:bg-zinc-900 border-gray-200 dark:border-zinc-800'
          : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 hover:border-blue-300 dark:hover:border-blue-600'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                categoryColors[article.source.category] || 'bg-gray-100 text-gray-800'
              }`}
            >
              {categoryLabels[article.source.category] || article.source.category}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {article.source.name}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {timeAgo}
            </span>
          </div>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`block text-lg font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors ${
              article.isRead ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-gray-100'
            }`}
            onClick={() => onMarkRead(article.id, true)}
          >
            {article.title}
          </a>

          {article.summary && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
              {article.summary}
            </p>
          )}
        </div>

        <button
          onClick={() => onMarkRead(article.id, !article.isRead)}
          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
            article.isRead
              ? 'bg-gray-200 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-zinc-600'
              : 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800'
          }`}
          title={article.isRead ? 'Mark as unread' : 'Mark as read'}
        >
          {article.isRead ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19V5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      </div>
    </article>
  );
}
