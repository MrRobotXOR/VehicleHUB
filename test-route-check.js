/**
 * Quick route-existence checker — development utility.
 * Checks whether the listings API routes are registered on the backend.
 * Usage: node test-route-check.js
 *
 * For the full automated test suite, run:
 *   cd backend && npm test
 */
const http = require('http');

const routes = [
  '/api/v1/health',
  '/api/v1/listings/dashboard/stats',
  '/api/v1/listings/my',
];

(async () => {
  for (const path of routes) {
    await new Promise((resolve) => {
      http.get({ hostname: 'localhost', port: 5000, path }, (res) => {
        // 401 = route exists but requires auth (expected)
        // 200 = route exists and is public
        // 404 = route not registered
        const exists = res.status !== 404 && res.statusCode !== 404;
        console.log(`${exists ? 'EXISTS' : 'MISSING'} [${res.statusCode}] ${path}`);
        res.resume();
        resolve();
      }).on('error', (e) => {
        console.log(`ERROR   [---] ${path}  (${e.message})`);
        resolve();
      });
    });
  }
})();
