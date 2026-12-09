// Real hosted read-only checks. No token issuer, mocked responses or account reset.
// Preview access uses local OIDC or an ignored private file; credentials are redacted.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
const accessPath = process.env.PREVIEW_ACCESS_FILE;
const access = accessPath
  ? JSON.parse(await readFile(accessPath, 'utf8'))
  : { origin: process.env.PREVIEW_ORIGIN };
const oidcToken = process.env.VERCEL_OIDC_TOKEN;
if (!access.shareUrl && !oidcToken)
  throw Error('Provide local Vercel OIDC authentication or PREVIEW_ACCESS_FILE.');
const origin = new URL(access.origin).origin;
if (
  !/^https:\/\/dev-league-[a-z0-9]+-otavio-moury-s-projects\.vercel\.app$/.test(
    origin
  )
)
  throw Error('Refusing an unexpected hosted Preview target.');
if (access.shareUrl && new URL(access.shareUrl).origin !== origin)
  throw Error('Preview access origin mismatch.');
const secrets = [
  oidcToken,
  ...(access.shareUrl ? new URL(access.shareUrl).searchParams.values() : [])
].filter((value) => value && value.length > 10);
const sanitize = (value) =>
  secrets.reduce(
    (text, secret) => text.split(secret).join('[redacted]'),
    String(value)
  );
const directory = 'output/playwright/standard-hosted';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const checks = [],
  http = [],
  errors = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce'
  });
  // Scope the Vercel credential to this exact Preview. Supabase requests must
  // never receive it. Route continuation preserves the real hosted response.
  if (oidcToken && !access.shareUrl) {
    await context.route(origin + '/**', (route) =>
      route.continue({
        headers: {
          ...route.request().headers(),
          'x-vercel-trusted-oidc-idp-token': oidcToken
        }
      })
    );
  }
  const requestOptions =
    oidcToken && !access.shareUrl
      ? { headers: { 'x-vercel-trusted-oidc-idp-token': oidcToken } }
      : {};
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(sanitize(error.message)));
  await page.goto(access.shareUrl || origin + '/dashboard', { timeout: 60000 });
  await page.goto(origin + '/dashboard');
  await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
  await expect(
    page.getByText('Ambiente de teste local:', { exact: false })
  ).toHaveCount(0);
  const scripts = await page
    .locator('script[src]')
    .evaluateAll((elements) => elements.map((element) => element.src));
  const entry = scripts.find(
    (url) =>
      new URL(url).origin === origin &&
      new URL(url).pathname.startsWith('/assets/')
  );
  assert.ok(entry, 'Expected deployed Vite entrypoint');
  const bundle = await (await context.request.get(entry, requestOptions)).text();
  assert.ok(
    bundle.includes('https://pfyhseakxuhbcskauuii.supabase.co'),
    'Expected approved Supabase URL in deployed artifact'
  );
  assert.ok(
    !bundle.includes('sb_publishable_fixture_only'),
    'Refusing local auth fixture in hosted artifact'
  );
  checks.push(
    'Protected deployed Standard renders real Supabase sign-in, without local fixture mode'
  );
  checks.push(
    'Deployed Vite entrypoint points to the approved development Supabase project'
  );
  for (const [path, status] of [
    ['/api/v1/health', 200],
    ['/api/v1/health/ready', 200],
    ['/api/v1/me', 401],
    ['/api/v1/problems', 401],
    ['/api/v1/me/practice/drafts', 401],
    ['/api/v1/education/workspace', 401],
    ['/api/v1/matchmaking/entry', 404]
  ]) {
    const response = await context.request.get(origin + path, {
      ...requestOptions,
      maxRedirects: 0,
      timeout: 60000
    });
    assert.equal(response.status(), status, path);
    const body = await response.json();
    if (status >= 400)
      assert.ok(
        body.error,
        'Expected application JSON error, not protection HTML'
      );
    http.push({ path, status });
  }
  checks.push(
    'Actual Preview → Render proxy: health/readiness 200, private routes 401, competitive route absent'
  );
  for (const path of [
    '/dashboard',
    '/practice',
    '/practice/10000000-0000-4000-8000-000000000001',
    '/education'
  ]) {
    await page.goto(origin + path);
    await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
  }
  checks.push(
    'Standard/catalog/direct challenge/Education routes and refresh render sign-in'
  );
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [path, name] of [
      ['/dashboard', 'standard'],
      ['/education', 'education']
    ]) {
      await page.goto(origin + path);
      await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        `${name} ${width}`
      );
      await page.getByLabel('E-mail', { exact: true }).focus();
      await page.keyboard.press('Tab');
      await expect(page.getByLabel('Senha', { exact: true })).toBeFocused();
      await page.screenshot({
        path: `${directory}/${name}-login-${width}.png`,
        fullPage: true
      });
    }
  }
  checks.push(
    'Public sign-in keyboard navigation and 1440/768/320 without page overflow'
  );
  assert.deepEqual(errors, []);
  const report = {
    publicationChecks: 'PASS',
    workflowAcceptance: 'BLOCKED',
    origin,
    http,
    checks,
    errors,
    blockedReason:
      'This read-only publication check does not exercise authenticated workflows. Check accounts separately and complete real authenticated acceptance.',
    notExecuted: [
      'Authenticated catalog',
      'Draft save/refresh/logout-login',
      'Recovery in separate browser context',
      'Two-account isolation',
      'Language/version behavior',
      'Concurrent-save editor recovery',
      'Education teacher/student authenticated regression'
    ]
  };
  await writeFile(
    directory + '/hosted-readiness-report.json',
    JSON.stringify(report, null, 2)
  );
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  const report = {
    publicationChecks: 'FAIL',
    workflowAcceptance: 'BLOCKED',
    origin,
    http,
    checks,
    errors,
    error: sanitize(error.message)
  };
  await writeFile(
    directory + '/hosted-readiness-report.json',
    JSON.stringify(report, null, 2)
  );
  console.error(JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
