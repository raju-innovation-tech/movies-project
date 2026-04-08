import React, { useCallback, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { searchShows, localSearch, getAllCachedShows, type Show, type SearchResult } from '@/lib/api';

interface SearchBarProps {
  onSelect: (show: Show) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Show[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }

    // Immediate local search
    const local = localSearch(getAllCachedShows(), value);
    if (local.length) {
      setResults(local.slice(0, 10));
      setOpen(true);
    }

    // Debounced API search (300ms)
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const apiResults = await searchShows(value);
        const shows = apiResults.map((r: SearchResult) => r.show).slice(0, 10);
        setResults(shows);
        setOpen(true);
      } catch {
        // Keep local results
      } finally {
        setLoading(false);
      }
    }, 300);
  }, []);

  const handleSelect = (show: Show) => {
    setOpen(false);
    setQuery('');
    onSelect(show);
  };

  return (
    <div className="relative">
      <div className="flex items-center bg-secondary/80 rounded-lg px-3 py-2 gap-2 backdrop-blur-sm border border-border/50 focus-within:border-primary/50 transition-colors">
        <Search className="w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={e => handleSearch(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search by name, ID, or year..."
          className="bg-transparent outline-none text-foreground text-sm placeholder:text-muted-foreground flex-1 w-48 md:w-64"
        />
        {query && (
          <button onClick={() => { setQuery(''); setResults([]); setOpen(false); }}>
            <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
        {loading && <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-lg shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto">
          {results.map(show => (
            <button
              key={show.id}
              onClick={() => handleSelect(show)}
              className="flex items-center gap-3 w-full px-4 py-3 hover:bg-accent transition-colors text-left"
            >
              {show.image ? (
                <img src={show.image.medium} alt={show.name} className="w-10 h-14 object-cover rounded" />
              ) : (
                <div className="w-10 h-14 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">{show.name.charAt(0)}</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{show.name}</p>
                <p className="text-xs text-muted-foreground">
                  {show.premiered?.slice(0, 4) || 'N/A'} · {show.genres.slice(0, 2).join(', ') || show.type}
                  {show.rating.average && ` · ★${show.rating.average}`}
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground">#{show.id}</span>
            </button>
          ))}
        </div>
      )}

      {/* Backdrop to close */}
      {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}
    </div>
  );
};

export default SearchBar;
