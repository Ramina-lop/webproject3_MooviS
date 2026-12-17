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
