// All communication with TMDB goes through our Cloudflare Worker.
// The secret token is stored in the Worker, never in this file.
const BASE_URL = 'https://moovis.raminazununova0.workers.dev/';
const IMAGE_URL = 'https://image.tmdb.org/t/p/';
const PLACEHOLDER = 'assets/placeholder.jpeg';
let genreCache = null;

const request = async (path, params = {}, signal) => {
  const url = new URL(path, BASE_URL);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No connection. Check your internet and the Worker address.');
  }
  if (!response.ok) {
    throw new Error(`Movie server error: HTTP ${response.status}`);
  }
  return response.json();
};

export const getImageUrl = (path, size = 'w500') =>
  path ? `${IMAGE_URL}${size}${path}` : PLACEHOLDER;

export const getGenres = async () => {
  if (genreCache) return genreCache;
  const [movie, tv] = await Promise.all([
    request('/genre/movie/list'),
    request('/genre/tv/list'),
  ]);
  const unique = new Map([...movie.genres, ...tv.genres].map((genre) => [genre.id, genre]));
  genreCache = [...unique.values()];
  return genreCache;
};

// Turns any TMDB movie or series into one Movie object
export const normalizeMovie = (raw, genreList = [], type = raw.media_type || 'movie') => {
  const date = raw.release_date || raw.first_air_date || '';
  const genres = raw.genres
    ? raw.genres.map((genre) => genre.name)
    : genreList.filter((genre) => raw.genre_ids?.includes(genre.id)).map((genre) => genre.name);
  return {
    id: raw.id,
    type,
    title: raw.title || raw.name || 'Untitled',
    poster: getImageUrl(raw.poster_path),
    year: date.slice(0, 4),
    rating: Number((raw.vote_average || 0).toFixed(1)),
    overview: raw.overview || 'No description yet.',
    genres,
  };
};

export const searchMovies = async (query, page = 1, signal) => {
  const text = query.trim();
  if (!text) return [];
  const [data, genres] = await Promise.all([
    request('/search/multi', { query: text, page }, signal),
    getGenres(),
  ]);
  // search/multi also returns people, so we keep only movies and series
  return data.results
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .map((item) => normalizeMovie(item, genres));
};

const getList = async (path) => {
  const [data, genres] = await Promise.all([request(path), getGenres()]);
  return data.results.map((item) => normalizeMovie(item, genres, 'movie'));
};

export const getPopularMovies = () => getList('/movie/popular');
export const getTopRatedMovies = () => getList('/movie/top_rated');

export const getMovieDetails = async (id, type = 'movie') => {
  const data = await request(`/${type}/${id}`, { append_to_response: 'credits' });
  const { cast = [], crew = [] } = data.credits || {};
  // Series have "created_by" instead of one director
  const directors = type === 'movie'
    ? crew.filter((person) => person.job === 'Director')
    : data.created_by || [];
  return {
    ...normalizeMovie(data, [], type),
    runtime: data.runtime || data.episode_run_time?.[0] || null,
    directors: directors.map((person) => person.name),
    actors: cast.slice(0, 6).map((person) => person.name),
  };
};
