# Настройка Cloudflare Worker

1. На dash.cloudflare.com откройте Workers & Pages и создайте Worker из шаблона Hello World.
2. Нажмите Edit code, вставьте `worker.js`, затем Deploy.
3. В Settings → Variables and Secrets добавьте:
   - `TMDB_TOKEN`, тип **Secret**: ваш Read Access Token;
   - `ALLOWED_ORIGINS`, тип Text: `http://127.0.0.1:5500,http://localhost:5500`
4. После публикации на GitHub Pages добавьте через запятую `https://ВАШ-ЛОГИН.github.io` (без пути и `/` в конце).
5. Скопируйте адрес Worker в `BASE_URL` в `js/api.js`.

Ограничение: проверка Origin останавливает чужие сайты в браузере, но не запросы из программ вроде curl.
