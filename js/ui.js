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
