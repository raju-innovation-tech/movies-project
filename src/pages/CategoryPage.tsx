import React, { useEffect, useState, useCallback } from 'react';
import { Show, loadMoreShows, filterByType, getLoadedCount, isFullyLoaded } from '@/lib/api';
import { ShowCard } from '@/components/ShowCard';

interface CategoryPageProps {
  type: 'tv' | 'movie' | 'game';
  title: string;
  onShowSelect: (show: Show) => void;
}

const CategoryPage: React.FC<CategoryPageProps> = ({ type, title, onShowSelect }) => {
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const all = await loadMoreShows(10);
      if (!cancelled) {
        setShows(filterByType(all, type));
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [type]);

  const handleClick = useCallback((show: Show) => onShowSelect(show), [onShowSelect]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 px-6 pb-20 page-transition-enter">
      <h1 className="text-4xl font-display tracking-wide text-foreground mb-2">{title}</h1>
      <p className="text-muted-foreground mb-8">{shows.length.toLocaleString()} titles available</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
        {shows.filter(s => s.image).slice(0, 200).map((show, i) => (
          <ShowCard key={show.id} show={show} onClick={handleClick} index={i} />
        ))}
      </div>
    </div>
  );
};

export default CategoryPage;
