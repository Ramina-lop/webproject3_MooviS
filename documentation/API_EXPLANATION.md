# Подробное объяснение API и файла `js/api.js`

## 1. Зачем нужно API и почему мы не храним фильмы сами?
Фильмов и сериалов сотни тысяч, они постоянно выходят, меняются рейтинги и описания. Хранить их в проекте невозможно — вместо этого мы запрашиваем актуальные данные у **TMDB** через **Cloudflare Worker**, чтобы не публиковать секретный токен в GitHub Pages.

## 2. Основные понятия
- **Endpoint** — конкретный путь на сервере, например `/movie/popular` или `/search/multi`.
- **`response.ok`** — свойство `true`, если HTTP-статус в диапазоне `200–299`, иначе `false` (например `404` или `500`).
- **`try / catch`** — перехватывает сетевые ошибки (нет интернета, отмена запроса).
- **Нормализация** — приведение разных ответов API (у фильма `title` и `release_date`, у сериала `name` и `first_air_date`) к единому объекту `Movie`.

## 3. Полный оригинальный код `js/api.js`
```javascript
// All communication with TMDB goes through our Cloudflare Worker.
// The secret token is stored in the Worker, never in this file.
const BASE_URL = 'https://YOUR-WORKER.workers.dev';
const IMAGE_URL = 'https://image.tmdb.org/t/p/';
const PLACEHOLDER = 'assets/placeholder.svg';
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

```

## 4. Построчный разбор `js/api.js`
- `const BASE_URL = 'https://YOUR-WORKER.workers.dev';` — базовый адрес Cloudflare Worker, через который идут все запросы.
- `const IMAGE_URL = 'https://image.tmdb.org/t/p/';` — базовый адрес CDN TMDB для постеров.
- `const PLACEHOLDER = 'assets/placeholder.svg';` — запасная картинка, если постера нет.
- `let genreCache = null;` — переменная для кэширования списка жанров, чтобы не запрашивать их повторно.
- `const request = async (path, params = {}, signal) => {` — общая асинхронная функция запроса; принимает путь, объект query-параметров и `AbortSignal`.
- `const url = new URL(path, BASE_URL);` — безопасно собирает полный URL из базового адреса и пути.
- `Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));` — добавляет параметры запроса (`?query=...&page=1`).
- `response = await fetch(url, { signal });` — отправляет HTTP-запрос и ждёт ответ; `signal` позволяет отменить устаревший поиск.
- `if (error.name === 'AbortError') throw error;` — пробрасывает отмену запроса без превращения её в ошибку «Нет соединения».
- `if (!response.ok) throw new Error(...);` — ловит HTTP-ошибки (401, 403, 404, 500).
- `return response.json();` — преобразует JSON-ответ сервера в JavaScript-объект.
- `export const getImageUrl = (path, size = 'w500') => ...` — формирует ссылку на постер или возвращает заглушку.
- `export const getGenres = async () => ...` — параллельно (`Promise.all`) загружает жанры фильмов и сериалов, убирает дубли через `Map` и сохраняет в `genreCache`.
- `export const normalizeMovie = (raw, genreList = [], type = raw.media_type || 'movie') => ...` — превращает «сырой» объект TMDB в единый формат: `id`, `type`, `title`, `poster`, `year`, `rating`, `overview`, `genres`.
- `export const searchMovies = async (query, page = 1, signal) => ...` — ищет фильмы и сериалы через `/search/multi`, отфильтровывает актёров (`person`) и нормализует результаты.
- `export const getPopularMovies = () => getList('/movie/popular');` — загружает популярные фильмы.
- `export const getTopRatedMovies = () => getList('/movie/top_rated');` — загружает рекомендованные (top rated) фильмы.
- `export const getMovieDetails = async (id, type = 'movie') => ...` — получает детали с `append_to_response=credits`, добавляя длительность (`runtime`), режиссёров/создателей и первых 6 актёров.

## 5. Пример нормализованного объекта
```json
{
  "id": 27205,
  "type": "movie",
  "title": "Inception",
  "poster": "https://image.tmdb.org/t/p/w500/...",
  "year": "2010",
  "rating": 8.4,
  "overview": "A thief who steals corporate secrets...",
  "genres": ["Action", "Science Fiction"]
}
```
