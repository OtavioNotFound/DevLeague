// Shared real-hosted browser harness. Never persist auth state or print credentials.
import { readFile, stat } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { expect } from '@playwright/test';
const hostedOrigin =
  'https://dev-league-i6iho5qe7-otavio-moury-s-projects.vercel.app';
const reviewedHostedOrigins = new Set([
  hostedOrigin,
  'https://dev-league-lqhv9rt7e-otavio-moury-s-projects.vercel.app'
]);
export const origin =
  process.env.TEST_FRONTEND_ORIGIN ||
  process.env.PREVIEW_ORIGIN ||
  hostedOrigin;
if (!reviewedHostedOrigins.has(origin) && origin !== 'http://127.0.0.1:5174')
  throw Error('Refusing an unreviewed hosted acceptance target.');
if (reviewedHostedOrigins.has(origin) && !process.env.VERCEL_OIDC_TOKEN)
  throw Error('Local Vercel OIDC is required.');
const file = process.env.HOSTED_ACCOUNTS_FILE;
if (!file || (await stat(file)).mode & 0o077)
  throw Error('A private mode-0600 account file is required.');
const accounts = parseEnv(await readFile(file, 'utf8'));
const sensitive = [
  process.env.VERCEL_OIDC_TOKEN,
  ...Object.entries(accounts)
    .filter(([k]) => k.startsWith('TEST_'))
    .map(([, v]) => v)
].filter(Boolean);
export const sanitize = (value) =>
  sensitive
    .reduce((s, v) => s.split(v).join('[redacted]'), String(value))
    .replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[redacted-token]');
export const button = (page, name) =>
  page.getByRole('button', { name, exact: true });
export const solution = (page) =>
  page.getByRole('textbox', { name: 'Código da solução', exact: true });
export async function context(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce'
  });
  if (reviewedHostedOrigins.has(origin))
    await ctx.route(origin + '/**', (route) =>
      route.continue({
        headers: {
          ...route.request().headers(),
          'x-vercel-trusted-oidc-idp-token': process.env.VERCEL_OIDC_TOKEN
        }
      })
    );
  return ctx;
}
export async function api(page, path, method = 'GET', body) {
  return page.evaluate(
    async ({ path, method, body }) => {
      const key = Object.keys(sessionStorage).find((k) =>
        k.endsWith('-auth-token')
      );
      const session = key ? JSON.parse(sessionStorage.getItem(key)) : null;
      const response = await fetch('/api/v1' + path, {
        method,
        headers: {
          Authorization: 'Bearer ' + session?.access_token,
          'Content-Type': 'application/json'
        },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
      return {
        status: response.status,
        data: response.status === 204 ? null : await response.json()
      };
    },
    { path, method, body }
  );
}
export async function login(page, role, path = '/dashboard') {
  await page.goto(origin + path, { timeout: 60000 });
  await page
    .getByLabel('E-mail', { exact: true })
    .fill(accounts[`TEST_${role}_EMAIL`]);
  await page
    .getByLabel('Senha', { exact: true })
    .fill(accounts[`TEST_${role}_PASSWORD`]);
  await button(page, 'Entrar').click();
  await expect(button(page, 'Sair da conta')).toBeVisible({ timeout: 90000 });
  await expect(
    button(page, 'Salvar meu perfil')
      .or(button(page, 'Aceitar e continuar'))
      .or(
        page.getByRole('heading', {
          name: /Um problema|Seu próximo passo|Escolha sua próxima|Nenhum vínculo/
        })
      )
      .first()
  ).toBeVisible({ timeout: 90000 });
  if (await button(page, 'Salvar meu perfil').count()) {
    await page
      .getByLabel('Nome de usuário', { exact: true })
      .fill(
        role === 'TEACHER' ? 'std_pilot_teacher_1209' : 'std_pilot_student_1209'
      );
    await button(page, 'Salvar meu perfil').click();
    await expect(button(page, 'Aceitar e continuar')).toBeVisible({
      timeout: 30000
    });
  }
  if (await button(page, 'Aceitar e continuar').count()) {
    for (const name of [
      'Declaro ter 18 anos ou mais.',
      'Li e aceito os Termos da alpha.',
      'Li e aceito o Aviso de privacidade.'
    ])
      await page.getByLabel(name, { exact: true }).check();
    await button(page, 'Aceitar e continuar').click();
  }
  await expect
    .poll(
      async () => {
        const me = await api(page, '/me');
        return me.status === 200 && me.data.eligibility.eligible;
      },
      { timeout: 60000 }
    )
    .toBe(true);
}
export async function capture(page, path) {
  await page.screenshot({
    path,
    fullPage: true,
    mask: [
      page.locator('.standard-account'),
      page.locator('.connected-account'),
      page.locator('input[type="email"],input[type="password"]')
    ]
  });
}
