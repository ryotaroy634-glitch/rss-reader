'use client';

import ArticleCard from './ArticleCard';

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

interface ArticleListProps {
  articles: Article[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onMarkRead: (id: string, isRead: boolean) => void;
  showUnreadOnly: boolean;
  onToggleUnreadOnly: () => void;
}

export default function ArticleList({
  articles,
  isLoading,
  hasMore,
  onLoadMore,
  onMarkRead,
  showUnreadOnly,
  onToggleUnreadOnly,
}: ArticleListProps) {
  return (
    <div className="flex-1 h-screen overflow-y-auto scrollbar-thin">
      <div className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 p-4 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Articles
          </h2>
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={showUnreadOnly}
              onChange={onToggleUnreadOnly}
              className="w-4 h-4 rounded border-gray-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500"
            />
            Unread only
          </label>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {articles.length === 0 && !isLoading ? (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              No articles
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              No articles found. Try refreshing or changing filters.
            </p>
          </div>
        ) : (
          <>
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onMarkRead={onMarkRead}
              />
            ))}

            {hasMore && (
              <div className="text-center py-4">
                <button
                  onClick={onLoadMore}
                  disabled={isLoading}
                  className="px-4 py-2 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}

        {isLoading && articles.length === 0 && (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="p-4 border border-gray-200 dark:border-zinc-700 rounded-lg animate-pulse"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-5 w-20 bg-gray-200 dark:bg-zinc-700 rounded-full" />
                  <div className="h-4 w-32 bg-gray-200 dark:bg-zinc-700 rounded" />
                </div>
                <div className="h-6 w-3/4 bg-gray-200 dark:bg-zinc-700 rounded mb-2" />
                <div className="h-4 w-full bg-gray-200 dark:bg-zinc-700 rounded" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
