import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { chromium, expect } from '@playwright/test';
import { startFixture } from './pi-local-fixture.mjs';
const f = await startFixture();
let browser, vite;
const errors = [];
try {
  f.accounts.otherStudent.subject = randomUUID();
  const token = await f.sign('otherStudent');
  async function call(path, method = 'GET', body) {
    return fetch(f.origin + '/api/v1' + path, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });
  }
  assert.equal((await call('/me')).status, 404);
  const policy = await (await call('/me/policy')).json();
  assert.equal(policy.termsVersion, 'pi-fixture-v1');
  assert.equal((await fetch(f.origin + '/api/v1/me/policy')).status, 401);
  Object.assign(process.env, {
    VITE_AUTH_FIXTURE_MODE: 'true',
    VITE_SUPABASE_URL: f.issuer,
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture_only',
    PI_API_PROXY_TARGET: f.origin
  });
  const req = createRequire(
    new URL('../apps/web-vite/package.json', import.meta.url)
  );
  const { createServer } = await import(req.resolve('vite'));
  vite = await createServer({
    root: new URL('../apps/web-vite', import.meta.url).pathname,
    server: { host: '127.0.0.1', port: 0 }
  });
  await vite.listen();
  browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(
    `http://127.0.0.1:${vite.httpServer.address().port}/education`
  );
  await page
    .getByLabel('E-mail', { exact: true })
    .fill('otherstudent@example.test');
  await page.getByLabel('Senha', { exact: true }).fill('test-adult-only');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(
    page.getByRole('heading', {
      name: 'Complete seu perfil DevLeague',
      exact: true
    })
  ).toBeVisible();
  await page
    .getByLabel('Nome de usuário', { exact: true })
    .fill('new_profile_' + randomUUID().slice(0, 6));
  await page
    .getByRole('button', { name: 'Salvar meu perfil', exact: true })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'Concluir acesso ao piloto',
      exact: true
    })
  ).toBeVisible();
  let me = await (await call('/me')).json();
  assert.equal(me.eligibility.eligible, false);
  assert.equal(me.consents.over18, false);
  await page
    .getByLabel('Declaro ter 18 anos ou mais.', { exact: true })
    .check();
  await page
    .getByLabel('Li e aceito os Termos da alpha.', { exact: true })
    .check();
  await page
    .getByLabel('Li e aceito o Aviso de privacidade.', { exact: true })
    .check();
  await page
    .getByRole('button', { name: 'Aceitar e continuar', exact: true })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'Nenhum vínculo disponível',
      exact: true
    })
  ).toBeVisible();
  me = await (await call('/me')).json();
  assert.equal(me.eligibility.eligible, true);
  assert.equal(me.consents.over18, true);
  const workspace = await (await call('/education/workspace')).json();
  assert.deepEqual(workspace.memberships, []);
  await page.reload();
  await expect(
    page.getByRole('heading', {
      name: 'Nenhum vínculo disponível',
      exact: true
    })
  ).toBeVisible();
  await expect(page.locator('.connected-error')).toBeEmpty();
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      )
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({
      status: 'PASS',
      checks: [
        'missing profile response',
        'authenticated policy endpoint',
        'profile creation',
        'no implicit consent',
        'explicit current policy consent',
        'empty authorized membership',
        'reload',
        'no page errors'
      ],
      identity: 'controlled local issuer; no hosted user created'
    })
  );
} finally {
  await browser?.close();
  await vite?.close();
  await f.close();
}
