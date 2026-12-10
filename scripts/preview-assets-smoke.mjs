// Read-only protected Preview asset verification; never prints authorized access URLs.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
const origin = process.env.TEST_FRONTEND_ORIGIN;
assert.match(origin || '', /^https:\/\/dev-league-[a-z0-9]+-otavio-moury-s-projects\.vercel\.app$/);
const access = JSON.parse(await readFile(process.env.VERCEL_PREVIEW_ACCESS_FILE, 'utf8'));
assert.equal(new URL(access.url).origin, origin);
const root = process.env.ASSET_REPORT_DIRECTORY || 'output/playwright/cloud-checkpoint';
await mkdir(root, { recursive: true });
const raw = await fetch(origin + '/home', { redirect: 'manual' });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext(), page = await context.newPage();
  try { await page.goto(access.url); } catch { throw Error('Protected access failed'); }
  const names = (await readdir('apps/web-vite/dist/assets')).filter(name => name.includes('worker') || name.endsWith('.woff2') || name.endsWith('.ttf'));
  assert.ok(names.some(name => name.includes('editor.worker')));
  const checks = [];
  const api = [];
  for (const path of ['/api/v1/health', '/api/v1/health/ready']) {
    const response = await context.request.get(origin + path, { timeout: 60000 });
    assert.equal(response.status(), 200);
    const body = await response.json();
    assert.equal(body.status, 'ok');
    if (path.endsWith('/ready')) assert.equal(body.dependencies?.postgres, 'ready');
    api.push({ path, status: response.status(), body });
  }
  for (const name of names) {
    const response = await context.request.get(origin + '/assets/' + name);
    checks.push({ path: '/assets/' + name, status: response.status(), contentType: response.headers()['content-type'], bytes: (await response.body()).length });
  }
  const report = { result: checks.every(item => item.status === 200 && item.bytes > 10000) && [302, 401, 403].includes(raw.status) ? 'PASS' : 'FAIL', unauthenticatedStatus: raw.status, protectionEnabled: true, api, checks };
  await writeFile(root + '/hosted-assets.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  assert.equal(report.result, 'PASS');
} finally { await browser.close(); }
