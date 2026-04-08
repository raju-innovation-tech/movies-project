import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Show, loadMoreShows, getTopShows, getShowsByGenre, isFullyLoaded, getLoadedCount } from '@/lib/api';
import { ShowCard } from '@/components/ShowCard';
import { Play, Info } from 'lucide-react';

interface HomeScreenProps {
  onShowSelect: (show: Show) => void;
}

const GENRES = ['Drama', 'Comedy', 'Action', 'Thriller', 'Science-Fiction', 'Horror', 'Romance', 'Crime', 'Fantasy', 'Adventure'];

const HomeScreen: React.FC<HomeScreenProps> = ({ onShowSelect }) => {
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroShow, setHeroShow] = useState<Show | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadMoreShows(5);
      if (!cancelled) {
        setShows(loaded);
        const top = getTopShows(loaded, 20);
        setHeroShow(top[Math.floor(Math.random() * Math.min(5, top.length))]);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Infinite scroll - lazy loading
  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      async ([entry]) => {
        if (entry.isIntersecting && !isFullyLoaded()) {
          const more = await loadMoreShows(3);
          setShows(more);
        }
      },
      { rootMargin: '600px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading]);

  const handleClick = useCallback((show: Show) => onShowSelect(show), [onShowSelect]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading shows...</p>
        </div>
      </div>
    );
  }

  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '');

  return (
    <div className="min-h-screen page-transition-enter">
      {/* Hero Section */}
      {heroShow && (
        <div className="relative h-[70vh] w-full overflow-hidden">
          {heroShow.image && (
            <img
              src={heroShow.image.original}
              alt={heroShow.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0" style={{ background: 'var(--hero-gradient)' }} />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />

          <div className="absolute bottom-0 left-0 p-12 max-w-2xl fade-up">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase mb-2 block">Today's Top Show</span>
            <h1 className="text-5xl md:text-7xl font-display tracking-wide text-foreground mb-4">{heroShow.name}</h1>
            <div className="flex items-center gap-3 mb-4 text-sm text-muted-foreground">
              {heroShow.rating.average && <span className="text-primary font-semibold">★ {heroShow.rating.average}</span>}
              {heroShow.premiered && <span>{heroShow.premiered.slice(0, 4)}</span>}
              {heroShow.genres.slice(0, 3).map(g => (
                <span key={g} className="bg-accent px-2 py-0.5 rounded text-accent-foreground text-xs">{g}</span>
              ))}
            </div>
            {heroShow.summary && (
              <p className="text-foreground/80 text-sm leading-relaxed line-clamp-3 mb-6">
                {stripHtml(heroShow.summary)}
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => handleClick(heroShow)}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded font-semibold hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Play className="w-5 h-5" /> Play
              </button>
              <button
                onClick={() => handleClick(heroShow)}
                className="flex items-center gap-2 bg-secondary/80 text-secondary-foreground px-6 py-3 rounded font-semibold hover:bg-accent transition-all backdrop-blur-sm"
              >
                <Info className="w-5 h-5" /> More Info
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Rows */}
      <div className="px-6 pb-20 -mt-20 relative z-10 space-y-10">
        {/* Top Rated */}
        <ShowRow title="Top Rated" shows={getTopShows(shows, 20)} onClick={handleClick} />

        {/* Genre Rows */}
        {GENRES.map(genre => {
          const genreShows = getShowsByGenre(shows, genre);
          if (genreShows.length < 5) return null;
          return <ShowRow key={genre} title={genre} shows={genreShows.slice(0, 30)} onClick={handleClick} />;
        })}

        {/* All Shows Grid */}
        <div>
          <h2 className="text-2xl font-display tracking-wide text-foreground mb-4">
            All Shows <span className="text-sm text-muted-foreground font-sans">({getLoadedCount().toLocaleString()} loaded)</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
            {shows.filter(s => s.image).slice(0, 200).map((show, i) => (
              <ShowCard key={show.id} show={show} onClick={handleClick} index={i} />
            ))}
          </div>
        </div>

        {/* Sentinel for infinite scroll */}
        <div ref={bottomRef} className="h-20 flex items-center justify-center">
          {!isFullyLoaded() && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading more...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Horizontal scrolling row
const ShowRow: React.FC<{ title: string; shows: Show[]; onClick: (s: Show) => void }> = React.memo(({ title, shows, onClick }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!shows.length) return null;

  return (
    <div className="slide-in-row">
      <h2 className="text-2xl font-display tracking-wide text-foreground mb-3">{title}</h2>
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide pb-2"
      >
        {shows.map((show, i) => (
          <div key={show.id} className="flex-shrink-0 w-[150px]">
            <ShowCard show={show} onClick={onClick} index={i} />
          </div>
        ))}
      </div>
    </div>
  );
});

ShowRow.displayName = 'ShowRow';

export default HomeScreen;
