import React from 'react';
import { Show } from '@/lib/api';
import { X, Play, Bookmark, BookmarkCheck, Clock } from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface ShowPreviewProps {
  show: Show;
  onClose: () => void;
}

const ShowPreview: React.FC<ShowPreviewProps> = ({ show, onClose }) => {
  const { watchlist, addToWatchlist, removeFromWatchlist, addToWatchHistory } = useAuth();
  const inWatchlist = watchlist.includes(show.id);

  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '');

  const handleWatch = () => {
    addToWatchHistory(show.id);
  };

  const toggleWatchlist = () => {
    if (inWatchlist) removeFromWatchlist(show.id);
    else addToWatchlist(show.id);
  };

  return (
    <>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 animate-in fade-in duration-300" onClick={onClose} />
      <div className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[700px] bg-card rounded-lg overflow-hidden z-50 shadow-2xl border border-border animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        {/* Image */}
        <div className="relative h-[300px]">
          {show.image ? (
            <img src={show.image.original} alt={show.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-muted" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 bg-background/60 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-background/80 transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 -mt-16 relative">
          <h2 className="text-3xl font-display tracking-wide text-foreground mb-2">{show.name}</h2>

          <div className="flex items-center gap-3 mb-4 text-sm text-muted-foreground flex-wrap">
            {show.rating.average && <span className="text-primary font-semibold">★ {show.rating.average}</span>}
            {show.premiered && <span>{show.premiered.slice(0, 4)}</span>}
            <span className="capitalize">{show.type}</span>
            {show.runtime && <span>{show.runtime} min</span>}
            {show.network && <span>{show.network.name}</span>}
          </div>

          <div className="flex gap-2 mb-4 flex-wrap">
            {show.genres.map(g => (
              <span key={g} className="bg-accent px-3 py-1 rounded-full text-xs text-accent-foreground">{g}</span>
            ))}
          </div>

          {show.summary && (
            <p className="text-foreground/80 text-sm leading-relaxed mb-6">
              {stripHtml(show.summary)}
            </p>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleWatch}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded font-semibold hover:bg-primary/90 transition-all hover:scale-[1.02]"
            >
              <Play className="w-5 h-5" /> Watch Now
            </button>
            <button
              onClick={toggleWatchlist}
              className="flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded font-semibold hover:bg-accent transition-all"
            >
              {inWatchlist ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
              {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
            <button
              onClick={handleWatch}
              className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-3 rounded hover:bg-accent transition-all"
              title="Mark as watched"
            >
              <Clock className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ShowPreview;
