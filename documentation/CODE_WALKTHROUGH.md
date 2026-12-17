# Полный разбор кода проекта (CODE_WALKTHROUGH)

## Файл: `index.html`

**Назначение:** Семантическая разметка страницы: header с навигацией, main (#catalogView и #libraryView), два модальных окна <dialog>, footer, toast и кнопка Scroll to Top.

```html
<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Movie Search: Movie Library &amp; Personal Cinema Space</title>
  <link rel="icon" href="assets/logo.svg">
  <link href="https://fonts.googleapis.com/css2?family=Michroma&family=Nunito+Sans:wght@400;700&family=Share+Tech+Mono&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
</head>
<body>
  <header class="header">
    <a class="logo" href="#catalog"><img src="assets/logo.svg" alt="" width="36" height="36">Movie Search</a>
    <button class="btn burger" id="burger" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav" aria-label="Main">
      <a class="btn" href="#catalog">Catalog</a>
      <a class="btn" href="#library">My Library</a>
      <button class="btn" id="themeToggle" aria-pressed="false">Dark theme</button>
      <button class="btn btn-accent" id="accountBtn">Account</button>
    </nav>
  </header>

  <main>
    <section id="catalogView">
      <div class="deck panel">
        <p class="led">System ready</p>
        <h1>Insert your next movie</h1>
        <p>Find films and series, then keep them in your personal cinema archive.</p>
        <form class="display" id="searchForm" role="search">
          <label for="searchInput">Title</label>
          <input id="searchInput" type="search" autocomplete="off" placeholder="Type a movie or series">
          <button class="btn" type="button" id="clearSearch">Clear</button>
        </form>
      </div>

      <section class="history" aria-labelledby="historyTitle">
        <h2 id="historyTitle">Search history</h2>
        <div class="chips" id="historyList"></div>
        <button class="btn" id="clearHistory">Clear history</button>
      </section>

      <form class="filters panel" id="filters" aria-label="Filters">
        <label>Genre <select name="genre"><option value="">All</option></select></label>
        <label>Year <input name="year" type="number" min="1900" max="2030" placeholder="Any"></label>
        <label>Type <select name="type"><option value="">All</option><option value="movie">Movies</option><option value="tv">Series</option></select></label>
        <label>Sort <select name="sort"><option value="">Default</option><option value="rating">Rating</option><option value="year">Year</option><option value="title">A to Z</option></select></label>
        <button class="btn" type="reset">Reset filters</button>
      </form>

      <section id="resultsSection" hidden><h2>Search results</h2><div class="grid" id="results" aria-live="polite"></div></section>
      <section><h2>Popular now</h2><div class="grid" id="popular"></div></section>
      <section><h2>Recommended</h2><div class="grid" id="recommended"></div></section>
    </section>

    <section id="libraryView" hidden>
      <div class="panel">
        <h1 id="greeting">Your cinema memory</h1>
        <dl class="stats" id="stats"></dl>
      </div>
      <div class="tabs" role="tablist">
        <button class="btn" role="tab" data-tab="favorites" aria-selected="true">Favorites</button>
        <button class="btn" role="tab" data-tab="collections" aria-selected="false">Collections</button>
        <button class="btn" role="tab" data-tab="reviews" aria-selected="false">Reviews</button>
      </div>
      <div id="libraryContent" role="tabpanel"></div>
    </section>
  </main>

  <footer class="footer">
    <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
    <a href="https://www.themoviedb.org">themoviedb.org</a>
  </footer>

  <dialog class="modal" id="movieModal" aria-label="Movie details">
    <button class="btn close" data-close aria-label="Close">X</button>
    <div id="movieContent"></div>
  </dialog>

  <dialog class="modal" id="authModal" aria-labelledby="authTitle">
    <button class="btn close" data-close aria-label="Close">X</button>
    <h2 id="authTitle">Log in</h2>
    <p>Study demo: accounts live only in this browser and are not real security.</p>
    <form id="authForm" class="stack" novalidate>
      <label id="nameField" hidden>User name <input name="username" autocomplete="name"></label>
      <label>Email or login <input name="login" autocomplete="username" required></label>
      <label>Password <input name="password" type="password" minlength="6" autocomplete="current-password" required></label>
      <p class="form-error" id="authError" role="alert"></p>
      <button class="btn btn-accent" type="submit">Log in</button>
      <button class="btn" type="button" id="authSwitch">Register instead</button>
      <button class="btn" type="button" id="demoBtn">Use Demo User</button>
      <button class="btn" type="button" id="logoutBtn" hidden>Log out</button>
    </form>
  </dialog>

  <div class="toast" id="toast" role="status"></div>
  <button class="btn scroll-top" id="scrollTop" aria-label="Scroll to top" hidden>Top</button>
  <script type="module" src="js/main.js"></script>
</body>
</html>

```

## Файл: `css/base.css`

**Назначение:** Цветовая палитра (CSS-переменные), светлая и тёмная темы, сброс box-sizing, базовые шрифты (Michroma, Nunito Sans, Share Tech Mono), поддержка prefers-reduced-motion.

```css
:root {
  --silver: #c9ced6;
  --graphite: #2b2d36;
  --cream: #efe6d2;
  --rose: #c98b9b;
  --violet: #75658f;
  --neon: #5de4f0;
  --bg: #b9bfca;
  --surface: var(--cream);
  --text: var(--graphite);
  --metal: linear-gradient(#f4f6f9, var(--silver) 48%, #aab0bb 52%, #d5d9e0);
  --raised: inset 0 1px 0 #fff, 0 4px 0 #6d7280, 0 7px 12px #0004;
  --sunken: inset 0 3px 8px #000a;
  --radius: 14px;
  --gap: 1rem;
}
[data-theme="dark"] {
  --bg: #17181f;
  --surface: var(--graphite);
  --text: var(--cream);
  --metal: linear-gradient(#5b5f6e, #444856 48%, #353844 52%, #484c5b);
  --raised: inset 0 1px 0 #fff3, 0 4px 0 #0d0e12, 0 7px 12px #0008;
}
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font: 1rem/1.55 "Nunito Sans", sans-serif;
  color: var(--text);
  background: var(--bg) repeating-linear-gradient(90deg, #ffffff0a 0 1px, transparent 1px 4px);
  transition: background-color .3s, color .3s;
}
h1, h2, h3 { font-family: Michroma, sans-serif; line-height: 1.3; }
h1 { font-size: clamp(1.4rem, 5vw, 2.4rem); }
h2 { font-size: 1.1rem; }
img { max-width: 100%; display: block; }
a { color: inherit; }
input, select, textarea, button { font: inherit; }
input, select, textarea {
  width: 100%;
  padding: .55rem .75rem;
  color: var(--graphite);
  background: #fff;
  border: 2px solid #8a909d;
  border-radius: 8px;
}
:focus-visible { outline: 3px solid var(--neon); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}

```

## Файл: `css/layout.css`

**Назначение:** Mobile-first сетка: header, бургер-меню, адаптивные Flexbox/Grid-контейнеры для карточек, фильтров и статистики.

```css
/* Mobile first: one column, wider screens are added below */
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap);
  padding: .8rem var(--gap);
  background: var(--metal);
  box-shadow: var(--raised);
}
.logo { display: flex; align-items: center; gap: .6rem; font-family: Michroma, sans-serif; text-decoration: none; }
.nav { display: none; width: 100%; flex-direction: column; gap: .7rem; }
.nav.open { display: flex; }
main, .footer { width: min(1200px, 100% - 2rem); margin: 1.5rem auto; }
main section { margin-bottom: 2rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--gap); }
.filters { display: grid; gap: var(--gap); margin-bottom: 2rem; }
.history, .chips, .tabs { display: flex; flex-wrap: wrap; align-items: center; gap: .7rem; }
.tabs { margin-bottom: 1.5rem; }
.stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--gap); }
.stack { display: grid; gap: .9rem; }
.footer { text-align: center; font-size: .85rem; }
@media (min-width: 700px) {
  .burger { display: none; }
  .nav { display: flex; width: auto; flex-direction: row; }
  .filters { grid-template-columns: repeat(5, 1fr); align-items: end; }
  .stats { grid-template-columns: repeat(4, 1fr); }
}

```

## Файл: `css/components.css`

**Назначение:** Стиль Skeuomorphism + Retro Technology + Y2K: металлические градиенты, объёмные кнопки с фасками, индикатор LED, дисплей поиска, карточки-диски, модальные окна, skeleton и toast.

```css
.panel {
  padding: 1.25rem;
  background: var(--surface);
  border: 3px solid var(--silver);
  border-radius: var(--radius);
  box-shadow: var(--raised);
}
.deck { background: var(--metal); text-align: center; }
.led { font-family: "Share Tech Mono", monospace; }
.led::before {
  content: "";
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: .5rem;
  border-radius: 50%;
  background: var(--neon);
  box-shadow: 0 0 10px var(--neon);
}
.display {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .7rem;
  padding: 1rem;
  border-radius: var(--radius);
  background: linear-gradient(160deg, #3a3d4a, #14151b 45%);
  box-shadow: var(--sunken);
  color: var(--neon);
  font-family: "Share Tech Mono", monospace;
}
.display input { flex: 1 1 200px; background: #0d1a1f; color: var(--neon); border-color: var(--violet); }
.btn {
  display: inline-block;
  padding: .5rem 1rem;
  color: var(--text);
  background: var(--metal);
  border: 1px solid #6d7280;
  border-radius: 10px;
  box-shadow: var(--raised);
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: transform .1s, box-shadow .1s, filter .2s;
}
.btn:hover { filter: brightness(1.08); }
.btn:active { transform: translateY(4px); box-shadow: var(--sunken); }
.btn-accent { background: linear-gradient(#e7b7c2, var(--rose)); color: var(--graphite); }
.btn[aria-selected="true"], .btn[aria-pressed="true"] { box-shadow: var(--sunken), 0 0 8px var(--neon); }

/* Movie card: a disc case with a plastic spine */
.card {
  position: relative;
  padding: .6rem .6rem .6rem .9rem;
  background: var(--surface);
  border-left: 8px solid var(--violet);
  border-radius: 6px var(--radius) var(--radius) 6px;
  box-shadow: var(--raised);
  cursor: pointer;
  animation: appear .35s both;
  transition: transform .2s;
}
.card:hover { transform: translateY(-4px); }
.card img { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 6px; }
.card h3 { font-size: .8rem; margin: .6rem 0 .2rem; }
.card p { margin: 0 0 .5rem; font: .85rem "Share Tech Mono", monospace; }
.skeleton { min-height: 280px; border-radius: var(--radius); background: linear-gradient(100deg, #8883 30%, #fff8 50%, #8883 70%) 0 / 200% 100%; animation: shimmer 1.2s linear infinite; }
.state { grid-column: 1 / -1; text-align: center; font-family: "Share Tech Mono", monospace; }
.stats div { padding: .8rem; border-radius: 8px; background: #14151b; color: var(--neon); box-shadow: var(--sunken); text-align: center; }
.stats dd { margin: 0; font: 2rem "Share Tech Mono", monospace; }

.modal { width: min(760px, 100% - 1.5rem); max-height: 90vh; padding: 1.25rem; color: var(--text); background: var(--surface); border: 6px solid var(--silver); border-radius: var(--radius); }
.modal[open] { animation: appear .25s; }
.modal::backdrop { background: #0d0e12c7; }
.close { float: right; }
.form-error { margin: 0; color: #b3263e; font-weight: 700; }
[data-theme="dark"] .form-error { color: #ff9aad; }
.toast { position: fixed; bottom: 1rem; left: 50%; translate: -50% 0; padding: .7rem 1.2rem; border-radius: 8px; background: #14151b; color: var(--neon); font-family: "Share Tech Mono", monospace; opacity: 0; pointer-events: none; transition: opacity .3s; }
.toast.show { opacity: 1; }
.scroll-top { position: fixed; right: 1rem; bottom: 4rem; }
@keyframes appear { from { opacity: 0; transform: translateY(12px); } }
@keyframes shimmer { to { background-position: -200% 0; } }

```

## Файл: `js/api.js`

**Назначение:** Вся логика общения с TMDB через Cloudflare Worker, обработка ошибок, кэш жанров и нормализация данных.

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

## Файл: `js/storage.js`

**Назначение:** Работа с LocalStorage, безопасное чтение/запись JSON, регистрация/вход с PBKDF2-хэшированием, Demo User, избранное, коллекции, рецензии, история поиска и тема.

```javascript
// All LocalStorage work. This is a study model, not real security.
const KEYS = { users: 'ms:users', session: 'ms:session', theme: 'ms:theme' };
const dataKey = (userId) => `ms:data:${userId}`;
const historyKey = () => `ms:history:${getCurrentUser()?.id || 'guest'}`;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// Theme
export const getTheme = () => read(KEYS.theme, 'light');
export const saveTheme = (theme) => write(KEYS.theme, theme);

// Accounts
const toHex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

const hashPassword = async (password, salt) => {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const options = { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 };
  return toHex(await crypto.subtle.deriveBits(options, key, 256));
};

export const getCurrentUser = () => {
  const id = read(KEYS.session, null);
  return read(KEYS.users, []).find((user) => user.id === id) || null;
};

export const register = async ({ username, login, password }) => {
  const name = username.trim();
  const id = login.trim().toLowerCase();
  if (!name || !id || !password) throw new Error('Fill in all fields.');
  if (id.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) throw new Error('Check the email address.');
  if (password.length < 6) throw new Error('Password needs at least 6 characters.');
  const users = read(KEYS.users, []);
  if (id === 'demo' || users.some((user) => user.login === id)) throw new Error('This login is taken.');
  const salt = crypto.randomUUID();
  const user = { id: crypto.randomUUID(), username: name, login: id, salt, hash: await hashPassword(password, salt) };
  write(KEYS.users, [...users, user]);
  write(KEYS.session, user.id);
  return user;
};

export const login = async ({ login: name, password }) => {
  const user = read(KEYS.users, []).find((item) => item.login === name.trim().toLowerCase());
  if (!user?.hash || (await hashPassword(password, user.salt)) !== user.hash) {
    throw new Error('Wrong login or password.');
  }
  write(KEYS.session, user.id);
  return user;
};

export const loginDemo = () => {
  const users = read(KEYS.users, []);
  if (!users.some((user) => user.id === 'demo')) {
    write(KEYS.users, [...users, { id: 'demo', username: 'Demo User', login: 'demo' }]);
  }
  write(KEYS.session, 'demo');
};

export const logout = () => localStorage.removeItem(KEYS.session);

// Personal library
const createDefaults = () => ({
  favorites: [],
  reviews: [],
  collections: ['Movie Night', 'Watch Later', 'All-Time Favorites']
    .map((name) => ({ id: crypto.randomUUID(), name, movies: [] })),
});

export const getUserData = () => {
  const user = getCurrentUser();
  if (!user) return null;
  const saved = read(dataKey(user.id), null);
  const data = { ...createDefaults(), ...saved };
  if (!saved) write(dataKey(user.id), data);
  return data;
};

// Reads the data, applies one change and saves everything back
const updateData = (change) => {
  const data = getUserData();
  if (!data) throw new Error('Please log in first.');
  change(data);
  write(dataKey(getCurrentUser().id), data);
};

const isSame = (a, b) => a.id === b.id && a.type === b.type;

export const toggleFavorite = (movie) => updateData((data) => {
  const exists = data.favorites.some((item) => isSame(item, movie));
  data.favorites = exists
    ? data.favorites.filter((item) => !isSame(item, movie))
    : [...data.favorites, movie];
});

export const createCollection = (name) => updateData((data) => {
  if (!name.trim()) throw new Error('Name the collection.');
  data.collections.push({ id: crypto.randomUUID(), name: name.trim(), movies: [] });
});

export const deleteCollection = (id) => updateData((data) => {
  data.collections = data.collections.filter((item) => item.id !== id);
});

export const addToCollection = (id, movie) => updateData((data) => {
  const collection = data.collections.find((item) => item.id === id);
  if (collection && !collection.movies.some((item) => isSame(item, movie))) collection.movies.push(movie);
});

export const removeFromCollection = (id, movie) => updateData((data) => {
  const collection = data.collections.find((item) => item.id === id);
  if (collection) collection.movies = collection.movies.filter((item) => !isSame(item, movie));
});

export const addReview = (movie, score, text) => updateData((data) => {
  if (!text.trim() || !(score >= 1 && score <= 10)) throw new Error('Add a score from 1 to 10 and some text.');
  data.reviews.push({ id: crypto.randomUUID(), movie, score, text: text.trim(), date: new Date().toISOString() });
});

export const deleteReview = (id) => updateData((data) => {
  data.reviews = data.reviews.filter((review) => review.id !== id);
});

// Search history: newest first, no duplicates, 8 items
export const getHistory = () => read(historyKey(), []);
export const addHistory = (query) => {
  const text = query.trim();
  if (text) write(historyKey(), [text, ...getHistory().filter((item) => item !== text)].slice(0, 8));
};
export const clearHistory = () => localStorage.removeItem(historyKey());

```

## Файл: `js/ui.js`

**Назначение:** Создание DOM-элементов через textContent (защита от XSS), рендер карточек, скелетонов, модального окна фильма, вкладок личного кабинета и уведомлений.

```javascript
// All DOM rendering lives here.
// User-supplied text is always assigned via textContent to prevent XSS.

const createEl = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = String(text);
  return el;
};

let toastTimer = null;

export const showToast = (message) => {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
};

export const renderSkeletons = (container, count = 6) => {
  container.replaceChildren();
  for (let i = 0; i < count; i += 1) {
    const skel = createEl('div', 'skeleton');
    skel.setAttribute('aria-hidden', 'true');
    container.append(skel);
  }
};

export const renderState = (container, message) => {
  container.replaceChildren(createEl('p', 'state', message));
};

export const renderGenreOptions = (selectEl, genres) => {
  selectEl.replaceChildren(new Option('All', ''));
  genres.forEach((genre) => {
    selectEl.append(new Option(genre.name, genre.name));
  });
};

export const renderHistory = (container, items, onSelect) => {
  container.replaceChildren();
  if (!items.length) {
    container.append(createEl('span', 'led', 'No recent searches'));
    return;
  }
  items.forEach((query) => {
    const chip = createEl('button', 'btn', query);
    chip.type = 'button';
    chip.addEventListener('click', () => onSelect(query));
    container.append(chip);
  });
};

const isSameMovie = (a, b) => a.id === b.id && a.type === b.type;

export const createMovieCard = (movie, { isFavorite = false, onOpen, onToggleFavorite }) => {
  const card = createEl('article', 'card');
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `${movie.title} (${movie.year || 'N/A'})`);

  const img = createEl('img');
  img.src = movie.poster || 'assets/placeholder.svg';
  img.alt = `${movie.title} poster`;
  img.loading = 'lazy';
  img.addEventListener('error', () => {
    img.src = 'assets/placeholder.svg';
  });

  const title = createEl('h3', '', movie.title);
  const metaText = `${movie.year || 'N/A'} | ★ ${movie.rating ?? '0.0'} | ${movie.type === 'tv' ? 'Series' : 'Movie'}`;
  const meta = createEl('p', '', metaText);

  const favBtn = createEl('button', 'btn', isFavorite ? 'Saved' : 'Bookmark');
  favBtn.type = 'button';
  favBtn.setAttribute('aria-pressed', String(isFavorite));
  favBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    onToggleFavorite(movie);
  });

  card.addEventListener('click', () => onOpen(movie));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen(movie);
    }
  });

  card.append(img, title, meta, favBtn);
  return card;
};

export const renderMovieGrid = (container, movies, userData, handlers, emptyMessage) => {
  container.replaceChildren();
  if (!movies.length) {
    renderState(container, emptyMessage || 'NO MOVIES FOUND. EVEN THE ARCHIVIST IS CONFUSED.');
    return;
  }
  const favorites = userData?.favorites || [];
  movies.forEach((movie) => {
    const isFav = favorites.some((item) => isSameMovie(item, movie));
    container.append(createMovieCard(movie, { ...handlers, isFavorite: isFav }));
  });
};

export const renderMovieModal = (container, movie, userData, handlers) => {
  container.replaceChildren();

  const layout = createEl('div', 'stack');
  const header = createEl('div', 'stack');

  const img = createEl('img');
  img.src = movie.poster || 'assets/placeholder.svg';
  img.alt = `${movie.title} poster`;
  img.style.maxWidth = '240px';
  img.style.borderRadius = '8px';
  img.addEventListener('error', () => {
    img.src = 'assets/placeholder.svg';
  });

  const title = createEl('h2', '', movie.title);
  const detailsParts = [
    movie.year || 'N/A',
    `Rating: ${movie.rating ?? '0.0'}/10`,
    movie.type === 'tv' ? 'Series' : 'Movie',
  ];
  if (movie.runtime) detailsParts.push(`${movie.runtime} min`);
  const meta = createEl('p', 'led', detailsParts.join(' | '));

  const genres = createEl('p', '', `Genres: ${movie.genres?.length ? movie.genres.join(', ') : 'Unknown'}`);
  const overview = createEl('p', '', movie.overview || 'No description yet.');

  header.append(img, title, meta, genres, overview);

  if (movie.directors?.length) {
    header.append(createEl('p', '', `Director / Creator: ${movie.directors.join(', ')}`));
  }
  if (movie.actors?.length) {
    header.append(createEl('p', '', `Cast: ${movie.actors.join(', ')}`));
  }

  const actions = createEl('div', 'chips');
  const isFav = (userData?.favorites || []).some((item) => isSameMovie(item, movie));
  const favBtn = createEl('button', 'btn btn-accent', isFav ? 'Remove from Favorites' : 'Add to Favorites');
  favBtn.type = 'button';
  favBtn.addEventListener('click', () => handlers.onToggleFavorite(movie));
  actions.append(favBtn);

  // Add to Collection form
  const collForm = createEl('form', 'stack');
  const collLabel = createEl('label', '', 'Add to collection');
  const collSelect = createEl('select');
  collSelect.name = 'collectionId';
  const collections = userData?.collections || [];
  if (collections.length) {
    collections.forEach((col) => collSelect.append(new Option(col.name, col.id)));
  } else {
    collSelect.append(new Option('Log in to use collections', ''));
  }
  collLabel.append(collSelect);
  const collBtn = createEl('button', 'btn', 'Add to Collection');
  collBtn.type = 'submit';
  collForm.append(collLabel, collBtn);
  collForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handlers.onAddToCollection(collSelect.value, movie);
  });

  // Review form
  const reviewForm = createEl('form', 'stack');
  const reviewTitle = createEl('h3', '', 'Write a Review');
  const scoreLabel = createEl('label', '', 'Score (1-10)');
  const scoreInput = createEl('input');
  scoreInput.type = 'number';
  scoreInput.name = 'score';
  scoreInput.min = '1';
  scoreInput.max = '10';
  scoreInput.value = '8';
  scoreInput.required = true;
  scoreLabel.append(scoreInput);

  const textLabel = createEl('label', '', 'Review text');
  const textArea = createEl('textarea');
  textArea.name = 'text';
  textArea.rows = 3;
  textArea.placeholder = 'Share your thoughts...';
  textArea.required = true;
  textLabel.append(textArea);

  const reviewBtn = createEl('button', 'btn btn-accent', 'Save Review');
  reviewBtn.type = 'submit';
  reviewForm.append(reviewTitle, scoreLabel, textLabel, reviewBtn);
  reviewForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handlers.onAddReview(movie, Number(scoreInput.value), textArea.value);
    textArea.value = '';
  });

  // Existing reviews for this movie
  const reviewsBlock = createEl('div', 'stack');
  reviewsBlock.append(createEl('h3', '', 'Your Reviews'));
  const movieReviews = (userData?.reviews || []).filter((r) => isSameMovie(r.movie, movie));
  if (!movieReviews.length) {
    reviewsBlock.append(createEl('p', '', 'No reviews yet for this title.'));
  } else {
    movieReviews.forEach((rev) => {
      const box = createEl('div', 'panel stack');
      const dateStr = new Date(rev.date).toLocaleDateString();
      box.append(createEl('p', 'led', `Score: ${rev.score}/10 | ${dateStr}`));
      box.append(createEl('p', '', rev.text));
      const delBtn = createEl('button', 'btn', 'Delete review');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => handlers.onDeleteReview(rev.id, movie));
      box.append(delBtn);
      reviewsBlock.append(box);
    });
  }

  layout.append(header, actions, collForm, reviewForm, reviewsBlock);
  container.append(layout);
};

export const renderLibraryStats = (statsEl, userData) => {
  statsEl.replaceChildren();
  const favCount = userData.favorites.length;
  const collCount = userData.collections.length;
  const reviewCount = userData.reviews.length;

  const uniqueKeys = new Set();
  userData.favorites.forEach((m) => uniqueKeys.add(`${m.type}:${m.id}`));
  userData.collections.forEach((c) => c.movies.forEach((m) => uniqueKeys.add(`${m.type}:${m.id}`)));
  const savedTotal = uniqueKeys.size;

  const items = [
    ['Favorites', favCount],
    ['Collections', collCount],
    ['Reviews', reviewCount],
    ['Saved Movies', savedTotal],
  ];

  items.forEach(([label, value]) => {
    const wrap = createEl('div');
    wrap.append(createEl('dt', '', label));
    wrap.append(createEl('dd', '', value));
    statsEl.append(wrap);
  });
};

export const renderLibraryTab = (container, tab, userData, handlers) => {
  container.replaceChildren();

  if (!userData) {
    const box = createEl('div', 'panel stack');
    box.append(createEl('p', '', 'Log in or use Demo User to access your personal library.'));
    const loginBtn = createEl('button', 'btn btn-accent', 'Open Account');
    loginBtn.type = 'button';
    loginBtn.addEventListener('click', handlers.onOpenAuth);
    box.append(loginBtn);
    container.append(box);
    return;
  }

  if (tab === 'favorites') {
    const grid = createEl('div', 'grid');
    renderMovieGrid(
      grid,
      userData.favorites,
      userData,
      {
        onOpen: handlers.onOpenMovie,
        onToggleFavorite: handlers.onToggleFavorite,
      },
      'No favorite movies yet. Bookmark something from the catalog!'
    );
    container.append(grid);
    return;
  }

  if (tab === 'collections') {
    const wrap = createEl('div', 'stack');

    const createForm = createEl('form', 'display');
    const nameInput = createEl('input');
    nameInput.placeholder = 'New collection name...';
    nameInput.required = true;
    const createBtn = createEl('button', 'btn btn-accent', 'Create');
    createBtn.type = 'submit';
    createForm.append(nameInput, createBtn);
    createForm.addEventListener('submit', (event) => {
      event.preventDefault();
      handlers.onCreateCollection(nameInput.value);
      nameInput.value = '';
    });
    wrap.append(createForm);

    if (!userData.collections.length) {
      wrap.append(createEl('p', 'state', 'No collections yet. Create your first one above.'));
    } else {
      userData.collections.forEach((col) => {
        const panel = createEl('div', 'panel stack');
        const head = createEl('div', 'chips');
        head.append(createEl('h3', '', `${col.name} (${col.movies.length})`));
        const delColBtn = createEl('button', 'btn', 'Delete collection');
        delColBtn.type = 'button';
        delColBtn.addEventListener('click', () => handlers.onDeleteCollection(col.id));
        head.append(delColBtn);
        panel.append(head);

        if (!col.movies.length) {
          panel.append(createEl('p', '', 'This collection is empty. Open a movie to add it.'));
        } else {
          const grid = createEl('div', 'grid');
          col.movies.forEach((movie) => {
            const card = createEl('article', 'card');
            const img = createEl('img');
            img.src = movie.poster || 'assets/placeholder.svg';
            img.alt = `${movie.title} poster`;
            img.addEventListener('error', () => { img.src = 'assets/placeholder.svg'; });
            const title = createEl('h3', '', movie.title);
            const openBtn = createEl('button', 'btn', 'Details');
            openBtn.type = 'button';
            openBtn.addEventListener('click', () => handlers.onOpenMovie(movie));
            const remBtn = createEl('button', 'btn', 'Remove');
            remBtn.type = 'button';
            remBtn.addEventListener('click', () => handlers.onRemoveFromCollection(col.id, movie));
            card.append(img, title, openBtn, remBtn);
            grid.append(card);
          });
          panel.append(grid);
        }
        wrap.append(panel);
      });
    }
    container.append(wrap);
    return;
  }

  if (tab === 'reviews') {
    const wrap = createEl('div', 'stack');
    if (!userData.reviews.length) {
      wrap.append(createEl('p', 'state', 'No reviews yet. Open any movie to leave your rating!'));
    } else {
      userData.reviews.forEach((rev) => {
        const panel = createEl('div', 'panel stack');
        const dateStr = new Date(rev.date).toLocaleDateString();
        panel.append(createEl('h3', '', `${rev.movie.title} (${rev.movie.year || 'N/A'})`));
        panel.append(createEl('p', 'led', `Score: ${rev.score}/10 | ${dateStr}`));
        panel.append(createEl('p', '', rev.text));
        const actions = createEl('div', 'chips');
        const openBtn = createEl('button', 'btn', 'Open movie');
        openBtn.type = 'button';
        openBtn.addEventListener('click', () => handlers.onOpenMovie(rev.movie));
        const delBtn = createEl('button', 'btn', 'Delete review');
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => handlers.onDeleteReview(rev.id));
        actions.append(openBtn, delBtn);
        panel.append(actions);
        wrap.append(panel);
      });
    }
    container.append(wrap);
  }
};

```

## Файл: `js/main.js`

**Назначение:** Точка входа: инициализация темы, загрузка данных, маршрутизация #catalog/#library, debounce поиска, фильтры/сортировка, обработчики форм и модальных окон.

```javascript
import {
  getGenres,
  getPopularMovies,
  getTopRatedMovies,
  searchMovies,
  getMovieDetails,
} from './api.js';
import {
  getTheme,
  saveTheme,
  getCurrentUser,
  register,
  login,
  loginDemo,
  logout,
  getUserData,
  toggleFavorite,
  createCollection,
  deleteCollection,
  addToCollection,
  removeFromCollection,
  addReview,
  deleteReview,
  getHistory,
  addHistory,
  clearHistory,
} from './storage.js';
import {
  showToast,
  renderSkeletons,
  renderState,
  renderGenreOptions,
  renderHistory,
  renderMovieGrid,
  renderMovieModal,
  renderLibraryStats,
  renderLibraryTab,
} from './ui.js';

const state = {
  popular: [],
  recommended: [],
  searchResults: [],
  activeQuery: '',
  activeTab: 'favorites',
  isRegisterMode: false,
  currentMovie: null,
  searchAbort: null,
};

const els = {
  burger: document.getElementById('burger'),
  nav: document.getElementById('nav'),
  themeToggle: document.getElementById('themeToggle'),
  accountBtn: document.getElementById('accountBtn'),
  catalogView: document.getElementById('catalogView'),
  libraryView: document.getElementById('libraryView'),
  searchForm: document.getElementById('searchForm'),
  searchInput: document.getElementById('searchInput'),
  clearSearch: document.getElementById('clearSearch'),
  historyList: document.getElementById('historyList'),
  clearHistory: document.getElementById('clearHistory'),
  filters: document.getElementById('filters'),
  resultsSection: document.getElementById('resultsSection'),
  results: document.getElementById('results'),
  popular: document.getElementById('popular'),
  recommended: document.getElementById('recommended'),
  greeting: document.getElementById('greeting'),
  stats: document.getElementById('stats'),
  libraryContent: document.getElementById('libraryContent'),
  tabs: document.querySelectorAll('[role="tab"]'),
  movieModal: document.getElementById('movieModal'),
  movieContent: document.getElementById('movieContent'),
  authModal: document.getElementById('authModal'),
  authTitle: document.getElementById('authTitle'),
  authForm: document.getElementById('authForm'),
  nameField: document.getElementById('nameField'),
  authError: document.getElementById('authError'),
  authSwitch: document.getElementById('authSwitch'),
  demoBtn: document.getElementById('demoBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  scrollTop: document.getElementById('scrollTop'),
};

const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  els.themeToggle.setAttribute('aria-pressed', String(isDark));
  els.themeToggle.textContent = isDark ? 'Light theme' : 'Dark theme';
  saveTheme(theme);
};

const applyFiltersAndSort = (movies) => {
  const formData = new FormData(els.filters);
  const genre = String(formData.get('genre') || '');
  const year = String(formData.get('year') || '').trim();
  const type = String(formData.get('type') || '');
  const sort = String(formData.get('sort') || '');

  let list = movies.filter((movie) => {
    if (genre && !movie.genres?.includes(genre)) return false;
    if (year && movie.year !== year) return false;
    if (type && movie.type !== type) return false;
    return true;
  });

  if (sort === 'rating') {
    list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sort === 'year') {
    list = [...list].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
  } else if (sort === 'title') {
    list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  }

  return list;
};

const updateAccountUI = () => {
  const user = getCurrentUser();
  els.accountBtn.textContent = user ? user.username : 'Account';
  els.logoutBtn.hidden = !user;
  els.demoBtn.hidden = Boolean(user);
};

const updateAuthMode = () => {
  els.authTitle.textContent = state.isRegisterMode ? 'Register' : 'Log in';
  els.nameField.hidden = !state.isRegisterMode;
  els.authForm.querySelector('button[type="submit"]').textContent = state.isRegisterMode ? 'Create account' : 'Log in';
  els.authSwitch.textContent = state.isRegisterMode ? 'Log in instead' : 'Register instead';
  els.authError.textContent = '';
};

const requireAuth = () => {
  if (getCurrentUser()) return true;
  showToast('Please log in or use Demo User first.');
  state.isRegisterMode = false;
  updateAuthMode();
  els.authModal.showModal();
  return false;
};

const handleToggleFavorite = (movie) => {
  if (!requireAuth()) return;
  try {
    toggleFavorite(movie);
    const data = getUserData();
    const isNowFav = data.favorites.some((item) => item.id === movie.id && item.type === movie.type);
    showToast(isNowFav ? 'Added to favorites.' : 'Removed from favorites.');
    refreshGrids();
    if (!els.libraryView.hidden) refreshLibrary();
    if (els.movieModal.open && state.currentMovie && state.currentMovie.id === movie.id) {
      renderMovieModal(els.movieContent, state.currentMovie, data, modalHandlers);
    }
  } catch (err) {
    showToast(err.message);
  }
};

const openMovie = async (movie) => {
  state.currentMovie = movie;
  renderMovieModal(els.movieContent, movie, getUserData(), modalHandlers);
  if (!els.movieModal.open) els.movieModal.showModal();

  try {
    const detailed = await getMovieDetails(movie.id, movie.type);
    state.currentMovie = detailed;
    renderMovieModal(els.movieContent, detailed, getUserData(), modalHandlers);
  } catch {
    // Keep basic normalized movie details visible if extra fetch fails
  }
};

const cardHandlers = {
  onOpen: openMovie,
  onToggleFavorite: handleToggleFavorite,
};

const modalHandlers = {
  onToggleFavorite: handleToggleFavorite,
  onAddToCollection: (collectionId, movie) => {
    if (!requireAuth()) return;
    if (!collectionId) {
      showToast('Create a collection first in My Library.');
      return;
    }
    addToCollection(collectionId, movie);
    showToast('COLLECTION SAVED SUCCESSFULLY');
    if (!els.libraryView.hidden) refreshLibrary();
  },
  onAddReview: (movie, score, text) => {
    if (!requireAuth()) return;
    try {
      addReview(movie, score, text);
      showToast('Review saved!');
      renderMovieModal(els.movieContent, state.currentMovie || movie, getUserData(), modalHandlers);
      if (!els.libraryView.hidden) refreshLibrary();
    } catch (err) {
      showToast(err.message);
    }
  },
  onDeleteReview: (reviewId, movie) => {
    if (!requireAuth()) return;
    deleteReview(reviewId);
    showToast('Review deleted.');
    renderMovieModal(els.movieContent, state.currentMovie || movie, getUserData(), modalHandlers);
    if (!els.libraryView.hidden) refreshLibrary();
  },
};

const refreshGrids = () => {
  const userData = getUserData();
  if (state.activeQuery) {
    els.resultsSection.hidden = false;
    renderMovieGrid(els.results, applyFiltersAndSort(state.searchResults), userData, cardHandlers);
  } else {
    els.resultsSection.hidden = true;
  }
  renderMovieGrid(els.popular, applyFiltersAndSort(state.popular), userData, cardHandlers);
  renderMovieGrid(els.recommended, applyFiltersAndSort(state.recommended), userData, cardHandlers);
};

const refreshHistory = () => {
  renderHistory(els.historyList, getHistory(), (query) => {
    els.searchInput.value = query;
    runSearch(query);
  });
};

const refreshLibrary = () => {
  const user = getCurrentUser();
  const userData = getUserData();
  els.greeting.textContent = user ? `Your cinema memory — ${user.username}` : 'Your cinema memory';
  if (userData) {
    renderLibraryStats(els.stats, userData);
  } else {
    els.stats.replaceChildren();
  }
  renderLibraryTab(els.libraryContent, state.activeTab, userData, {
    onOpenAuth: () => {
      state.isRegisterMode = false;
      updateAuthMode();
      els.authModal.showModal();
    },
    onOpenMovie: openMovie,
    onToggleFavorite: handleToggleFavorite,
    onCreateCollection: (name) => {
      try {
        createCollection(name);
        showToast('COLLECTION SAVED SUCCESSFULLY');
        refreshLibrary();
      } catch (err) {
        showToast(err.message);
      }
    },
    onDeleteCollection: (id) => {
      deleteCollection(id);
      showToast('Collection deleted.');
      refreshLibrary();
    },
    onRemoveFromCollection: (id, movie) => {
      removeFromCollection(id, movie);
      showToast('Removed from collection.');
      refreshLibrary();
    },
    onDeleteReview: (id) => {
      deleteReview(id);
      showToast('Review deleted.');
      refreshLibrary();
    },
  });
};

const handleRoute = () => {
  const showLibrary = window.location.hash === '#library';
  els.catalogView.hidden = showLibrary;
  els.libraryView.hidden = !showLibrary;
  if (showLibrary) refreshLibrary();
  els.nav.classList.remove('open');
  els.burger.setAttribute('aria-expanded', 'false');
};

const runSearch = async (rawQuery) => {
  const query = rawQuery.trim();
  state.activeQuery = query;
  if (!query) {
    els.resultsSection.hidden = true;
    return;
  }

  if (state.searchAbort) state.searchAbort.abort();
  state.searchAbort = new AbortController();

  els.resultsSection.hidden = false;
  renderSkeletons(els.results, 6);
  try {
    const movies = await searchMovies(query, 1, state.searchAbort.signal);
    state.searchResults = movies;
    addHistory(query);
    refreshHistory();
    renderMovieGrid(els.results, applyFiltersAndSort(movies), getUserData(), cardHandlers);
  } catch (err) {
    if (err.name === 'AbortError') return;
    renderState(els.results, err.message);
  }
};

let debounceTimer = null;

const bindEvents = () => {
  window.addEventListener('hashchange', handleRoute);

  els.burger.addEventListener('click', () => {
    const isOpen = els.nav.classList.toggle('open');
    els.burger.setAttribute('aria-expanded', String(isOpen));
  });

  els.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  els.accountBtn.addEventListener('click', () => {
    state.isRegisterMode = false;
    updateAuthMode();
    els.authModal.showModal();
  });

  els.searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    clearTimeout(debounceTimer);
    runSearch(els.searchInput.value);
  });

  els.searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runSearch(els.searchInput.value), 450);
  });

  els.clearSearch.addEventListener('click', () => {
    els.searchInput.value = '';
    state.activeQuery = '';
    state.searchResults = [];
    els.resultsSection.hidden = true;
  });

  els.clearHistory.addEventListener('click', () => {
    clearHistory();
    refreshHistory();
    showToast('Search history cleared.');
  });

  els.filters.addEventListener('change', refreshGrids);
  els.filters.addEventListener('input', refreshGrids);
  els.filters.addEventListener('reset', () => setTimeout(refreshGrids, 0));

  els.tabs.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      state.activeTab = tabBtn.dataset.tab;
      els.tabs.forEach((b) => b.setAttribute('aria-selected', String(b === tabBtn)));
      refreshLibrary();
    });
  });

  // Modal close handlers (X button, backdrop click, Escape is built-in for <dialog>)
  document.querySelectorAll('dialog.modal').forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  els.authSwitch.addEventListener('click', () => {
    state.isRegisterMode = !state.isRegisterMode;
    updateAuthMode();
  });

  els.authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    els.authError.textContent = '';
    const formData = new FormData(els.authForm);
    const payload = {
      username: String(formData.get('username') || ''),
      login: String(formData.get('login') || ''),
      password: String(formData.get('password') || ''),
    };
    try {
      if (state.isRegisterMode) {
        await register(payload);
        showToast('Account created!');
      } else {
        await login(payload);
        showToast('Welcome back!');
      }
      els.authForm.reset();
      els.authModal.close();
      updateAccountUI();
      refreshHistory();
      refreshGrids();
      if (!els.libraryView.hidden) refreshLibrary();
    } catch (err) {
      els.authError.textContent = err.message;
    }
  });

  els.demoBtn.addEventListener('click', () => {
    loginDemo();
    els.authModal.close();
    updateAccountUI();
    refreshHistory();
    refreshGrids();
    if (!els.libraryView.hidden) refreshLibrary();
    showToast('Logged in as Demo User.');
  });

  els.logoutBtn.addEventListener('click', () => {
    logout();
    els.authModal.close();
    updateAccountUI();
    refreshHistory();
    refreshGrids();
    if (!els.libraryView.hidden) refreshLibrary();
    showToast('Logged out.');
  });

  window.addEventListener('scroll', () => {
    els.scrollTop.hidden = window.scrollY < 300;
  });
  els.scrollTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
};

const loadInitialData = async () => {
  renderSkeletons(els.popular, 6);
  renderSkeletons(els.recommended, 6);
  try {
    const [genres, popular, topRated] = await Promise.all([
      getGenres(),
      getPopularMovies(),
      getTopRatedMovies(),
    ]);
    renderGenreOptions(els.filters.elements.genre, genres);
    state.popular = popular;
    state.recommended = topRated;
    refreshGrids();
  } catch (err) {
    renderState(els.popular, err.message);
    renderState(els.recommended, 'LOADING CINEMA DATA FAILED. Check Worker URL in js/api.js.');
  }
};

const init = () => {
  applyTheme(getTheme());
  updateAccountUI();
  refreshHistory();
  bindEvents();
  handleRoute();
  loadInitialData();
};

init();

```
