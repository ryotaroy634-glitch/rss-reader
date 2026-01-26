'use client';

interface Source {
  id: string;
  name: string;
  category: string;
  articleCount: number;
  unreadCount: number;
  isActive: boolean;
}

interface SidebarProps {
  sources: Source[];
  selectedSource: string | null;
  selectedCategory: string | null;
  onSelectSource: (sourceId: string | null) => void;
  onSelectCategory: (category: string | null) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

const categoryLabels: Record<string, string> = {
  NEWS_MEDIA: 'News Media',
  TECH_COMPANY: 'Tech Companies',
  SEMICONDUCTOR: 'Semiconductors',
};

const categoryIcons: Record<string, React.ReactNode> = {
  NEWS_MEDIA: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    </svg>
  ),
  TECH_COMPANY: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  SEMICONDUCTOR: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  ),
};

export default function Sidebar({
  sources,
  selectedSource,
  selectedCategory,
  onSelectSource,
  onSelectCategory,
  onRefresh,
  isRefreshing,
}: SidebarProps) {
  const categories = ['NEWS_MEDIA', 'TECH_COMPANY', 'SEMICONDUCTOR'];

  const groupedSources = categories.reduce((acc, category) => {
    acc[category] = sources.filter((s) => s.category === category);
    return acc;
  }, {} as Record<string, Source[]>);

  const totalUnread = sources.reduce((sum, s) => sum + s.unreadCount, 0);

  return (
    <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 h-screen overflow-y-auto scrollbar-thin">
      <div className="p-4 border-b border-gray-200 dark:border-zinc-800">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">RSS Reader</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Tech News Aggregator
        </p>
      </div>

      <div className="p-4 border-b border-gray-200 dark:border-zinc-800">
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors"
        >
          <svg
            className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {isRefreshing ? 'Refreshing...' : 'Refresh All'}
        </button>
      </div>

      <nav className="p-2">
        <button
          onClick={() => {
            onSelectSource(null);
            onSelectCategory(null);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
            !selectedSource && !selectedCategory
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
              : 'hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300'
          }`}
        >
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            All Articles
          </span>
          {totalUnread > 0 && (
            <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
              {totalUnread}
            </span>
          )}
        </button>

        {categories.map((category) => (
          <div key={category} className="mt-4">
            <button
              onClick={() => {
                onSelectSource(null);
                onSelectCategory(selectedCategory === category ? null : category);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                selectedCategory === category && !selectedSource
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                  : 'hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                {categoryIcons[category]}
                {categoryLabels[category]}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {groupedSources[category]?.reduce((sum, s) => sum + s.unreadCount, 0) || 0}
              </span>
            </button>

            <div className="ml-4 mt-1 space-y-1">
              {groupedSources[category]?.map((source) => (
                <button
                  key={source.id}
                  onClick={() => {
                    onSelectSource(source.id);
                    onSelectCategory(null);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    selectedSource === source.id
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                      : 'hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <span className="truncate">{source.name}</span>
                  {source.unreadCount > 0 && (
                    <span className="text-xs bg-gray-200 dark:bg-zinc-700 px-1.5 py-0.5 rounded-full">
                      {source.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
