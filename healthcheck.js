// ============================================================
// Automated Health Check Script
// ============================================================

import http from 'http';

const options = {
  hostname: '127.0.0.1',
  port: 3001,
  path: '/api/health',
  method: 'GET',
  timeout: 3000,
};

console.log('[HEALTH] Probing backend API health...');

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    if (res.statusCode === 200) {
      console.log('[HEALTH SUCCESS] Backend is healthy:', JSON.parse(body));
      process.exit(0);
    } else {
      console.error(`[HEALTH FAILURE] Backend returned status ${res.statusCode}: ${body}`);
      process.exit(1);
    }
  });
});

req.on('error', (err) => {
  console.error('[HEALTH FAILURE] Could not reach backend server:', err.message);
  process.exit(1);
});

req.on('timeout', () => {
  req.destroy();
  console.error('[HEALTH FAILURE] Backend health check timed out');
  process.exit(1);
});

req.end();
