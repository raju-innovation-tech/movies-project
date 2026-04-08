import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Show } from '@/lib/api';

interface ShowCardProps {
  show: Show;
  onClick: (show: Show) => void;
  index?: number;
}

export const ShowCard: React.FC<ShowCardProps> = React.memo(({ show, onClick, index = 0 }) => {
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { rootMargin: '200px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleClick = useCallback(() => onClick(show), [show, onClick]);

  return (
    <div
      ref={ref}
      onClick={handleClick}
      className="group relative cursor-pointer rounded overflow-hidden bg-secondary transition-transform duration-300 hover:scale-105 hover:z-10"
      style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
    >
      <div className="aspect-[2/3] w-full">
        {inView && show.image ? (
          <img
            src={show.image.medium}
            alt={show.name}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <span className="text-muted-foreground text-xs">{show.name.charAt(0)}</span>
          </div>
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
        <h3 className="text-sm font-semibold text-foreground truncate">{show.name}</h3>
        {show.rating.average && (
          <span className="text-xs text-primary font-medium">★ {show.rating.average}</span>
        )}
        <div className="flex gap-1 mt-1 flex-wrap">
          {show.genres.slice(0, 2).map(g => (
            <span key={g} className="text-[10px] bg-accent px-1.5 py-0.5 rounded text-accent-foreground">{g}</span>
          ))}
        </div>
      </div>
    </div>
  );
});

ShowCard.displayName = 'ShowCard';
