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
