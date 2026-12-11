/**
 * The endpoints the sandbox's MOCK API answers (implemented in public/sandbox/runner.html).
 * All data is invented practice data; nothing goes on the internet.
 */
export const MOCK_BASE = 'https://api.example.com';

export const MOCK_ENDPOINTS: { path: string; note: string }[] = [
  { path: 'GET /weather?city=London', note: 'practice forecast for London, Paris, Tokyo, Nairobi, Mumbai, Sydney or New York' },
  { path: 'GET /countries?name=&region=', note: 'a small list of countries (search and filter)' },
  { path: 'GET /countries/:code', note: 'one country, e.g. /countries/KE' },
  { path: 'GET /movies?search=', note: 'made-up movies; /movies/:id for one' },
  { path: 'GET /posts, /posts/:id, /users', note: 'sample blog posts and users' },
  { path: 'GET /quotes/random', note: 'a random quote' },
  { path: 'GET /sales', note: 'sample monthly sales figures' },
  { path: 'GET /error', note: 'always answers 500, to practise error handling' },
  { path: 'GET /slow', note: 'answers after 2 seconds, to practise loading states' },
  { path: '/notes and /items', note: 'a pretend REST store: GET list (?search=, ?sort=), POST, GET/PUT/PATCH/DELETE /notes/:id. Kept in this preview only.' },
  { path: 'codelab.mockServer.route(method, path, handler)', note: 'add your own pretend endpoint; codelab.mockServer.down = true simulates a broken connection' },
];
