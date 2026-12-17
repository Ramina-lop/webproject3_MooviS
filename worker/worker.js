// Cloudflare Worker: adds the secret token and allows only the requests we need
const ALLOWED_PATHS = /^\/(search\/multi|movie\/(popular|top_rated|\d+)|tv\/\d+|genre\/(movie|tv)\/list)$/;
const ALLOWED_PARAMS = ['query', 'page', 'append_to_response'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGINS.split(',').includes(origin);
    const headers = { 'Content-Type': 'application/json', Vary: 'Origin' };
    if (allowed) headers['Access-Control-Allow-Origin'] = origin;
    const fail = (status) => new Response(JSON.stringify({ error: status }), { status, headers });

    const url = new URL(request.url);
    if (!allowed) return fail(403);
    if (request.method !== 'GET' || !ALLOWED_PATHS.test(url.pathname)) return fail(404);

    const target = new URL(`https://api.themoviedb.org/3${url.pathname}`);
    ALLOWED_PARAMS.forEach((name) => {
      if (url.searchParams.has(name)) target.searchParams.set(name, url.searchParams.get(name));
    });
    const response = await fetch(target, {
      headers: { Authorization: `Bearer ${env.TMDB_TOKEN}`, Accept: 'application/json' },
    });
    return new Response(response.body, { status: response.status, headers });
  },
};
