// TVMaze API - fetches 10,000+ shows
const BASE_URL = 'https://api.tvmaze.com';

export interface Show {
  id: number;
  name: string;
  type: string;
  language: string;
  genres: string[];
  status: string;
  runtime: number | null;
  premiered: string | null;
  ended: string | null;
  rating: { average: number | null };
  image: { medium: string; original: string } | null;
  summary: string | null;
  network: { name: string } | null;
  _embedded?: { episodes?: Episode[] };
}

export interface Episode {
  id: number;
  name: string;
  season: number;
  number: number;
  airdate: string;
  runtime: number;
  image: { medium: string; original: string } | null;
  summary: string | null;
}

export interface SearchResult {
  score: number;
  show: Show;
}

// Fetch shows page by page (250 per page, 40 pages = 10,000)
export async function fetchShowsPage(page: number): Promise<Show[]> {
  const res = await fetch(`${BASE_URL}/shows?page=${page}`);
  if (!res.ok) {
    if (res.status === 404) return []; // no more pages
    throw new Error(`API error: ${res.status}`);
  }
  return res.json();
}

// Search shows by name
export async function searchShows(query: string): Promise<SearchResult[]> {
  const res = await fetch(`${BASE_URL}/search/shows?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Search error: ${res.status}`);
  return res.json();
}

// Fetch single show details
export async function fetchShowById(id: number): Promise<Show> {
  const res = await fetch(`${BASE_URL}/shows/${id}?embed=episodes`);
  if (!res.ok) throw new Error(`Show error: ${res.status}`);
  return res.json();
}

// Cache for all shows
let allShowsCache: Show[] = [];
let loadedPages = 0;
const MAX_PAGES = 40; // ~10,000 shows
let isLoading = false;
let loadPromise: Promise<void> | null = null;

export function getAllCachedShows(): Show[] {
  return allShowsCache;
}

export function getLoadedCount(): number {
  return allShowsCache.length;
}

export function isFullyLoaded(): boolean {
  return loadedPages >= MAX_PAGES;
}

// Load shows incrementally
export async function loadMoreShows(pagesToLoad = 3): Promise<Show[]> {
  if (isLoading && loadPromise) {
    await loadPromise;
    return allShowsCache;
  }
  if (loadedPages >= MAX_PAGES) return allShowsCache;

  isLoading = true;
  loadPromise = (async () => {
    const end = Math.min(loadedPages + pagesToLoad, MAX_PAGES);
    const promises: Promise<Show[]>[] = [];
    for (let i = loadedPages; i < end; i++) {
      promises.push(fetchShowsPage(i));
    }
    const results = await Promise.all(promises);
    for (const page of results) {
      allShowsCache = [...allShowsCache, ...page];
    }
    loadedPages = end;
    isLoading = false;
    loadPromise = null;
  })();
  await loadPromise;
  return allShowsCache;
}

// Filter shows by type
export function filterByType(shows: Show[], type: 'tv' | 'movie' | 'game'): Show[] {
  if (type === 'tv') return shows.filter(s => s.type === 'Scripted' || s.type === 'Reality' || s.type === 'Talk Show' || s.type === 'Documentary' || s.type === 'Variety' || s.type === 'News' || s.type === 'Panel Show');
  if (type === 'movie') return shows.filter(s => s.type === 'Animation' || (s.runtime && s.runtime > 60));
  if (type === 'game') return shows.filter(s => s.genres.some(g => g.toLowerCase().includes('game') || g.toLowerCase().includes('fantasy') || g.toLowerCase().includes('science-fiction')));
  return shows;
}

// Get top shows by rating
export function getTopShows(shows: Show[], count = 10): Show[] {
  return [...shows]
    .filter(s => s.rating.average && s.image)
    .sort((a, b) => (b.rating.average || 0) - (a.rating.average || 0))
    .slice(0, count);
}

// Get shows by genre
export function getShowsByGenre(shows: Show[], genre: string): Show[] {
  return shows.filter(s => s.genres.includes(genre) && s.image);
}

// Search locally by ID, name, or year
export function localSearch(shows: Show[], query: string): Show[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  
  // Search by ID
  const idMatch = parseInt(q);
  if (!isNaN(idMatch)) {
    const byId = shows.filter(s => s.id === idMatch);
    if (byId.length) return byId;
  }
  
  // Search by year
  const yearMatch = q.match(/^\d{4}$/);
  if (yearMatch) {
    return shows.filter(s => s.premiered?.startsWith(q)).slice(0, 50);
  }
  
  // Search by name
  return shows.filter(s => s.name.toLowerCase().includes(q)).slice(0, 50);
}
