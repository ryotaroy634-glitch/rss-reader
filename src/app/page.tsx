'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar, ArticleList } from '@/components';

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

interface Source {
  id: string;
  name: string;
  category: string;
  articleCount: number;
  unreadCount: number;
  isActive: boolean;
}

interface ArticlesResponse {
  data: Article[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchSources = useCallback(async () => {
    try {
      const res = await fetch('/api/sources');
      if (res.ok) {
        const data = await res.json();
        setSources(data);
      }
    } catch (error) {
      console.error('Failed to fetch sources:', error);
    }
  }, []);

  const fetchArticles = useCallback(
    async (pageNum: number, append = false) => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: pageNum.toString(),
          limit: '20',
        });

        if (selectedSource) {
          params.set('sourceId', selectedSource);
        }
        if (selectedCategory) {
          params.set('category', selectedCategory);
        }
        if (showUnreadOnly) {
          params.set('isRead', 'false');
        }

        const res = await fetch(`/api/articles?${params}`);
        if (res.ok) {
          const data: ArticlesResponse = await res.json();
          setArticles((prev) => (append ? [...prev, ...data.data] : data.data));
          setHasMore(pageNum < data.totalPages);
        }
      } catch (error) {
        console.error('Failed to fetch articles:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [selectedSource, selectedCategory, showUnreadOnly]
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/refresh', { method: 'POST' });
      if (res.ok) {
        await fetchSources();
        setPage(1);
        await fetchArticles(1);
      }
    } catch (error) {
      console.error('Failed to refresh:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleMarkRead = async (id: string, isRead: boolean) => {
    try {
      const res = await fetch(`/api/articles/${id}/read`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead }),
      });

      if (res.ok) {
        setArticles((prev) =>
          prev.map((a) => (a.id === id ? { ...a, isRead } : a))
        );
        setSources((prev) =>
          prev.map((s) => {
            const article = articles.find((a) => a.id === id);
            if (article && s.id === article.source.id) {
              return {
                ...s,
                unreadCount: isRead
                  ? Math.max(0, s.unreadCount - 1)
                  : s.unreadCount + 1,
              };
            }
            return s;
          })
        );
      }
    } catch (error) {
      console.error('Failed to mark article:', error);
    }
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchArticles(nextPage, true);
  };

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  useEffect(() => {
    setPage(1);
    fetchArticles(1);
  }, [fetchArticles]);

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-zinc-950">
      <Sidebar
        sources={sources}
        selectedSource={selectedSource}
        selectedCategory={selectedCategory}
        onSelectSource={setSelectedSource}
        onSelectCategory={setSelectedCategory}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      <main className="flex-1">
        <ArticleList
          articles={articles}
          isLoading={isLoading}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          onMarkRead={handleMarkRead}
          showUnreadOnly={showUnreadOnly}
          onToggleUnreadOnly={() => setShowUnreadOnly(!showUnreadOnly)}
        />
      </main>
    </div>
  );
}
