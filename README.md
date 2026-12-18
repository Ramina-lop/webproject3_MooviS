# Movie Search — Movie Library & Personal Cinema Space

Учебный веб-проект по дисциплине **Web Programming**. Интерактивная платформа для поиска фильмов и сериалов через **TMDB API** (через безопасный **Cloudflare Worker**) и ведения собственной цифровой киномедиатеки в браузере.

## Ссылки на проект и макеты

- **Живая демо-версия (GitHub Pages):** https://ramina-lop.github.io/webproject3_MooviS/
- **Макет интерфейса (Figma):** https://www.figma.com/design/SUGu5f9cwP6vmjg6Qm0Vnc/Untitled?node-id=0-1&t=K8nJnCzL4vqQHhdE-1
- **Презентация / материалы (Canva):** https://canva.link/pv1jc0duywvv8p1

## Проблема и идея

Зрители часто ищут фильмы на одном сайте, сохраняют названия в заметках, а отзывы пишут в третьем месте. **Movie Search** объединяет поиск, подробную информацию, закладки, тематические коллекции и рецензии в одном интерфейсе в стиле **Skeuomorphism + Retro Technology + Y2K**.

## Основные возможности

- Поиск фильмов и сериалов с **debounce** (450 мс) и отменой устаревших запросов (`AbortController`).
- Популярные и рекомендованные (Top Rated) фильмы на главной странице.
- Фильтрация по жанру, году и типу (`movie` / `tv`) + сортировка по рейтингу, году и алфавиту.
- Подробная карточка фильма в модальном окне (`<dialog>`): постер, жанры, длительность, описание, режиссёры/создатели, актёры.
- Избранное (Favorites), пользовательские коллекции (`Movie Night`, `Watch Later`, `All-Time Favorites` + создание/удаление своих).
- Система рецензий с оценкой от 1 до 10 и датой.
- История поиска (последние 8 уникальных запросов) с повторным поиском по клику.
- Демонстрационная локальная система аккаунтов (регистрация, вход с PBKDF2-хэшированием через Web Crypto API, **Demo User**, выход).
- Светлая и тёмная темы с сохранением в `localStorage`.
- Адаптивная вёрстка (mobile-first), бургер-меню, toast-уведомления, кнопка **Top**.

## Технологии

- HTML5 (семантические теги, `<dialog>`, ARIA)
- CSS3 (CSS Variables, Flexbox, Grid, Media Queries, `prefers-reduced-motion`)
- JavaScript ES6+ (ES Modules, `async/await`, Fetch API, `AbortController`, Web Crypto API)
- LocalStorage (JSON, разделение данных по `userId`)
- TMDB REST API + Cloudflare Worker (для скрытия секретного токена)

## Структура проекта

```text
movie-search-app/
├── index.html
├── .gitignore
├── assets/
│   ├── logo.svg
│   ├── placeholder.svg
│   └── icons/
├── css/
│   ├── base.css
│   ├── layout.css
│   └── components.css
├── js/
│   ├── api.js
│   ├── storage.js
│   ├── ui.js
│   └── main.js
├── worker/
│   ├── worker.js
│   └── SETUP.md
└── documentation/
    ├── PROJECT_EXPLANATION.md
    ├── API_EXPLANATION.md
    ├── CODE_WALKTHROUGH.md
    └── DEFENSE_QUESTIONS.md
