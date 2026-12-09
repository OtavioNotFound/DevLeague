// Real NestJS/JWT/PostgreSQL integration. Local synthetic issuer, not hosted Supabase.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { startFixture } from './pi-local-fixture.mjs';
const f = await startFixture();
const checks = [],
  errors = [];
let browser, vite;
const directory = 'output/playwright/standard-connected';
await mkdir(directory, { recursive: true });
async function request(who, path, method = 'GET', body, status = 200, token) {
  const response = await fetch(f.origin + '/api/v1' + path, {
    method,
    headers: {
      Authorization: `Bearer ${token ?? (await f.sign(who))}`,
      'Content-Type': 'application/json'
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  assert.equal(response.status, status, `${method} ${path}`);
  return response.json();
}
try {
  const catalog = await request('teacher', '/problems?limit=100');
  assert.ok(catalog.items.length > 0);
  const challenge = catalog.items.find(
    (item) =>
      item.languages.includes('javascript') && item.languages.includes('python')
  );
  assert.ok(challenge);
  const resource = `/me/practice/drafts/${challenge.versionId}/javascript`;
  assert.equal((await request('teacher', resource)).draft, null);
  const saved = await request('teacher', resource, 'PUT', {
    source: '',
    revision: 0
  });
  assert.equal(saved.draft.source, '');
  assert.equal(saved.draft.revision, 1);
  assert.equal((await request('student', resource)).draft, null);
  await request('student', resource, 'PUT', {
    source: 'private B',
    revision: 0
  });
  assert.equal((await request('teacher', resource)).draft.source, '');
  // Compete with the same real authenticated revision; no HTTP interception.
  const token = await f.sign('teacher');
  const competing = await Promise.all(
    ['winner one', 'winner two'].map((source) =>
      fetch(f.origin + '/api/v1' + resource, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ source, revision: 1 })
      })
    )
  );
  assert.deepEqual(
    competing.map((response) => response.status).sort(),
    [200, 409]
  );
  await request('teacher', resource, 'PUT', {
    source: 'browser seed',
    revision: 2
  });
  await request(
    'teacher',
    resource,
    'PUT',
    { source: 'forged', revision: 3, userId: f.accounts.student.id },
    400
  );
  await request(
    'teacher',
    `/me/practice/drafts/${challenge.versionId}/ruby`,
    'GET',
    undefined,
    400
  );
  await request(
    'teacher',
    `/me/practice/drafts/20000000-0000-4000-8000-999999999999/javascript`,
    'GET',
    undefined,
    404
  );
  await request('teacher', resource, 'GET', undefined, 401, 'invalid');
  await request(
    'teacher',
    resource,
    'GET',
    undefined,
    401,
    await f.sign('teacher', '-1m')
  );
  const anonymous = await fetch(f.origin + '/api/v1' + resource);
  assert.equal(anonymous.status, 401);
  const list = await request('teacher', '/me/practice/drafts');
  assert.ok(list.items.every((item) => !('source' in item)));
  assert.ok(
    (
      await f.db`select source from devleague.practice_draft where user_id = ${f.accounts.teacher.id}`
    )[0].source === 'browser seed'
  );
  checks.push(
    'real HTTP/JWT/PostgreSQL: empty code, independent owners, metadata, 400/401/404, expired signature, concurrent 200/409'
  );
  Object.assign(process.env, {
    VITE_AUTH_FIXTURE_MODE: 'true',
    VITE_SUPABASE_URL: f.issuer,
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture_only',
    PI_API_PROXY_TARGET: f.origin
  });
  const require = createRequire(
    new URL('../apps/web-vite/package.json', import.meta.url)
  );
  const { createServer } = await import(require.resolve('vite'));
  vite = await createServer({
    root: new URL('../apps/web-vite', import.meta.url).pathname,
    server: { host: '127.0.0.1', port: 0, hmr: false }
  });
  await vite.listen();
  const origin = `http://127.0.0.1:${vite.httpServer.address().port}`;
  browser = await chromium.launch();
  const a = await browser.newContext(),
    b = await browser.newContext(),
    other = await browser.newContext();
  const pa = await a.newPage(),
    pb = await b.newPage(),
    po = await other.newPage();
  for (const page of [pa, pb, po]) {
    page.setDefaultTimeout(10000);
    page.on('pageerror', (e) => errors.push(e.message));
  }
  const solution = (page) =>
    page.getByRole('textbox', { name: 'Código da solução', exact: true });
  const button = (page, name) =>
    page.getByRole('button', { name, exact: true });
  async function login(page, email, path = `/practice/${challenge.id}`) {
    await page.goto(origin + path);
    await page.getByLabel('E-mail', { exact: true }).fill(email);
    await page.getByLabel('Senha', { exact: true }).fill('test-adult-only');
    await button(page, 'Entrar').click();
    await expect(solution(page)).toBeVisible();
  }
  await login(pa, 'teacher@example.test');
  await expect(solution(pa)).toHaveValue('browser seed');
  await solution(pa).fill('code from browser A');
  await button(pa, 'Salvar rascunho').click();
  await expect(
    pa.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();
  await pa.reload();
  await expect(solution(pa)).toHaveValue('code from browser A');
  await button(pa, 'Sair da conta').click();
  await expect(pa.getByLabel('E-mail', { exact: true })).toBeVisible();
  await login(pb, 'teacher@example.test');
  await expect(solution(pb)).toHaveValue('code from browser A');
  await login(po, 'student@example.test');
  await expect(solution(po)).toHaveValue('private B');
  await button(po, 'Sair da conta').click();
  await login(po, 'teacher@example.test');
  await expect(solution(po)).toHaveValue('code from browser A');
  checks.push(
    'real browser UI: save/refresh/sign-out, separate browser context recovery, two-user isolation and account switch'
  );
  // Concurrent browser sessions: second account session keeps its local text on conflict.
  await solution(pb).fill('saved by B');
  await button(pb, 'Salvar rascunho').click();
  await expect(
    pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();
  await solution(po).fill('local concurrent');
  await button(po, 'Salvar rascunho').click();
  await expect(po.getByRole('alert')).toContainText('outra sessão');
  await expect(solution(po)).toHaveValue('local concurrent');
  po.once('dialog', (dialog) => dialog.dismiss());
  await button(po, 'Recarregar rascunho da conta').click();
  await expect(solution(po)).toHaveValue('local concurrent');
  po.once('dialog', (dialog) => dialog.accept());
  await button(po, 'Recarregar rascunho da conta').click();
  await expect(solution(po)).toHaveValue('saved by B');
  checks.push(
    'real browser concurrent 409 preserves current code and reload requires confirmation'
  );
  await b.setOffline(true);
  await solution(pb).fill('offline code');
  await button(pb, 'Salvar rascunho').click();
  await expect(pb.getByRole('alert')).toContainText('conexão');
  await expect(solution(pb)).toHaveValue('offline code');
  await b.setOffline(false);
  await button(pb, 'Tentar novamente').click();
  await expect(
    pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();
  await solution(pb).fill('unsaved guard');
  await pb.getByRole('link', { name: 'Voltar ao catálogo', exact: true }).click();
  await pb.locator(`.standard-list a[href^="/practice/${challenge.id}"]`).click();
  await expect(solution(pb)).toHaveValue('unsaved guard');
  await pb.getByLabel('Linguagem', { exact: true }).selectOption('python');
  await expect(solution(pb)).not.toHaveValue('unsaved guard');
  await pb.getByLabel('Linguagem', { exact: true }).selectOption('javascript');
  await expect(solution(pb)).toHaveValue('unsaved guard');
  await solution(pb).fill('offline code');
  await button(pb, 'Salvar rascunho').click();
  await expect(pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })).toBeVisible();
  await pb.getByLabel('Linguagem', { exact: true }).selectOption('python');
  await solution(pb).fill('');
  await button(pb, 'Salvar rascunho').click();
  await expect(
    pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();
  await pb.reload();
  await expect(solution(pb)).toHaveValue('');
  await pb.getByLabel('Linguagem', { exact: true }).selectOption('javascript');
  await expect(solution(pb)).toHaveValue('offline code');
  checks.push(
    'real network offline failure/retry; unsaved navigation/language retention; per-language empty draft restored'
  );
  // Keep the real backend response pending while the user continues editing.
  let releaseSave, reachedSave;
  const savedOnServer = new Promise((resolve) => {
    reachedSave = resolve;
  });
  const releaseResponse = new Promise((resolve) => {
    releaseSave = resolve;
  });
  const endpoint = '**/api/v1/me/practice/drafts/**';
  await pb.route(endpoint, async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    const response = await route.fetch();
    reachedSave();
    await releaseResponse;
    await route.fulfill({ response });
  });
  await solution(pb).fill('sent before delayed response');
  await button(pb, 'Salvar rascunho').click();
  await savedOnServer;
  await solution(pb).fill('newer text while saving');
  releaseSave();
  await expect(
    pb
      .getByRole('status')
      .filter({ hasText: 'Alterações não sincronizadas.' })
  ).toBeVisible();
  await expect(solution(pb)).toHaveValue('newer text while saving');
  await pb.unroute(endpoint);
  await button(pb, 'Salvar rascunho').click();
  await expect(
    pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();
  const expired = await f.sign('teacher', '-1m');
  await pb.route(endpoint, (route) =>
    route.continue({
      headers: {
        ...route.request().headers(),
        authorization: `Bearer ${expired}`
      }
    })
  );
  await solution(pb).fill('kept after expired token');
  await button(pb, 'Salvar rascunho').click();
  await expect(pb.getByRole('alert')).toContainText(
    'Sessão inválida ou expirada'
  );
  await expect(solution(pb)).toHaveValue('kept after expired token');
  await pb.unroute(endpoint);
  await button(pb, 'Tentar novamente').click();
  await expect(
    pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();
  checks.push(
    'real backend response delayed in transit cannot replace newer editor text; real expired-token 401 preserves text and retries'
  );
  // Restore the stable value used by the remaining navigation checks.
  await solution(pb).fill('offline code');
  await button(pb, 'Salvar rascunho').click();
  await expect(
    pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible();

  const otherChallenge = catalog.items.find(
    (item) => item.id !== challenge.id && item.languages.includes('javascript')
  );
  await pb.goto(origin + `/practice/${otherChallenge.id}`);
  await expect(solution(pb)).not.toHaveValue('offline code');
  await pb.goto(origin + `/practice/${challenge.id}`);
  await expect(solution(pb)).toHaveValue('offline code');
  for (const width of [1440, 768, 320]) {
    await pb.setViewportSize({ width, height: 1000 });
    if (width < 1024) await button(pb, 'Editor').click();
    assert.ok(
      (await pb.evaluate(() => document.documentElement.scrollWidth)) <= width
    );
    await pb.screenshot({
      path: `${directory}/workspace-${width}.png`,
      fullPage: true
    });
  }
  await pb.setViewportSize({ width: 1440, height: 1000 });
  await pb.getByRole('link', { name: 'Visão geral', exact: true }).click();
  await expect(
    pb.getByRole('link', { name: 'Retomar rascunho', exact: true })
  ).toBeVisible();
  await pb.screenshot({ path: `${directory}/dashboard.png`, fullPage: true });
  checks.push(
    'real challenge switch, saved dashboard continuation and 320/768/1440 without overflow'
  );

  await pb.getByRole('link', { name: 'Retomar rascunho', exact: true }).click();
  await expect(solution(pb)).toHaveValue('offline code');
  await solution(pb).fill('guarded browser back');
  await pb.goBack();
  await expect(pb.getByRole('link', { name: 'Retomar rascunho', exact: true })).toBeVisible();
  await pb.goForward();
  await expect(solution(pb)).toHaveValue('guarded browser back');
  await solution(pb).fill('offline code');
  await button(pb, 'Salvar rascunho').click();
  await expect(pb.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })).toBeVisible();
  checks.push('browser back/forward retains unsaved source in the account session');
  await po.goto(origin + '/dashboard');
  let releaseOld, reachedOld, completedOld;
  const oldReached = new Promise((resolve) => { reachedOld = resolve; });
  const oldResponse = new Promise((resolve) => { releaseOld = resolve; });
  const oldCompleted = new Promise((resolve) => { completedOld = resolve; });
  let firstOld = true;
  await po.route('**/api/v1/me/practice/drafts/**', async (route) => {
    if (!firstOld || !route.request().url().endsWith('/javascript')) return route.continue();
    firstOld = false;
    const response = await route.fetch(); reachedOld(); await oldResponse;
    await route.fulfill({ response }); completedOld();
  });
  await po.getByRole('link', { name: 'Retomar rascunho', exact: true }).click();
  await oldReached;
  await button(po, 'Sair da conta').click();
  await po.getByLabel('E-mail', { exact: true }).fill('student@example.test');
  await po.getByLabel('Senha', { exact: true }).fill('test-adult-only');
  await button(po, 'Entrar').click();
  await expect(solution(po)).toHaveValue('private B');
  releaseOld(); await oldCompleted;
  await expect(solution(po)).toHaveValue('private B');
  await po.unroute('**/api/v1/me/practice/drafts/**');
  checks.push('delayed real response from account A cannot reveal or replace account B code after sign-out/sign-in');
  assert.deepEqual(errors, []);
  const report = {
    status: 'PASS',
    persistence: 'real disposable local PostgreSQL',
    authentication:
      'local synthetic issuer with real ES256/JWKS verification; not hosted Supabase',
    checks,
    errors
  };
  await writeFile(directory + '/report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser?.close();
  await vite?.close();
  await f.close();
}
