// Opt-in writes of synthetic drafts through the existing hosted API and real Auth.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, firefox, expect } from '@playwright/test';
import {
  origin,
  context,
  login,
  api,
  button,
  solution,
  sanitize,
  capture
} from './hosted-pilot-browser.mjs';
if (!origin.startsWith('https://dev-league-i6iho5qe7-'))
  throw Error('Hosted acceptance requires the reviewed Vercel Preview.');
const root = 'output/playwright/standard-real-hosted';
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const contexts = [];
const checks = [];
const errors = [];
let secondBrowser,
  step = 'start';
const marker = Date.now();
const saved = (page) =>
  expect(
    page.getByRole('status').filter({ hasText: 'Rascunho salvo na sua conta.' })
  ).toBeVisible({ timeout: 30000 });
async function newPage(engine = browser) {
  const c = await context(engine);
  contexts.push(c);
  const p = await c.newPage();
  p.setDefaultTimeout(30000);
  p.on('pageerror', (e) => errors.push(sanitize(e.message)));
  return p;
}
const report = { origin, checkedAt: new Date().toISOString(), checks, errors };
try {
  const a = await newPage(),
    student = await newPage();
  step = 'teacher-onboarding';
  await login(a, 'TEACHER');
  step = 'student-onboarding';
  await login(student, 'STUDENT');
  checks.push(
    'Two real Supabase logins, supported profile bootstrap, adult declaration and current consents'
  );
  step = 'catalog';
  const catalog = await api(a, '/problems?limit=100');
  assert.equal(catalog.status, 200);
  assert.ok(catalog.data.items.length);
  const challenge = catalog.data.items.find((p) =>
    p.languages.includes('javascript')
  );
  assert.ok(challenge);
  report.catalogSize = catalog.data.items.length;
  const path = '/practice/' + challenge.id;
  const resource = `/me/practice/drafts/${challenge.versionId}/javascript`;
  await a.goto(origin + path);
  await expect(solution(a)).toBeVisible();
  checks.push(
    'Authenticated published catalog and detail served by the hosted API'
  );
  const codeA = `// Standard hosted acceptance ${marker}: account A\nconst accountA = true;`;
  const codeB = `// Standard hosted acceptance ${marker}: account B\nconst accountB = true;`;
  step = 'save-refresh';
  await solution(a).fill(codeA);
  await button(a, 'Salvar rascunho').click();
  await saved(a);
  await a.reload();
  await expect(solution(a)).toHaveValue(codeA);
  assert.equal((await api(a, resource)).data.draft.source, codeA);
  await button(a, 'Sair da conta').click();
  await expect(a.getByLabel('E-mail', { exact: true })).toBeVisible();
  await login(a, 'TEACHER');
  await a.goto(origin + path);
  await expect(solution(a)).toHaveValue(codeA);
  checks.push(
    'UI save acknowledged by backend; exact source restored after refresh and logout/login'
  );
  step = 'firefox-restoration';
  secondBrowser = await firefox.launch();
  const other = await newPage(secondBrowser);
  await login(other, 'TEACHER');
  await other.goto(origin + path);
  await expect(solution(other)).toHaveValue(codeA);
  checks.push(
    'Independent Firefox process/context restores the Chromium saved draft using a fresh real login'
  );
  step = 'isolation';
  await student.goto(origin + path);
  await expect(solution(student)).toBeVisible();
  assert.notEqual((await api(student, resource)).data.draft?.source, codeA);
  await solution(student).fill(codeB);
  await button(student, 'Salvar rascunho').click();
  await saved(student);
  await student.reload();
  await expect(solution(student)).toHaveValue(codeB);
  assert.equal((await api(a, resource)).data.draft.source, codeA);
  const metadata = await api(student, '/me/practice/drafts');
  assert.ok(metadata.data.items.every((d) => !('source' in d)));
  checks.push(
    'Two accounts save independent source at the same version/language; metadata does not expose source'
  );
  step = 'conflict';
  const winner = codeA + '\n// saved from Chromium';
  const local = codeA + '\n// unsaved in Firefox';
  await solution(other).fill(local);
  await solution(a).fill(winner);
  await button(a, 'Salvar rascunho').click();
  await saved(a);
  const conflict = other.waitForResponse(
    (r) => r.request().method() === 'PUT' && r.url().includes(resource)
  );
  await button(other, 'Salvar rascunho').click();
  assert.equal((await conflict).status(), 409);
  await expect(other.getByRole('alert')).toContainText('outra sessão');
  await expect(solution(other)).toHaveValue(local);
  other.once('dialog', (d) => d.dismiss());
  await button(other, 'Recarregar rascunho da conta').click();
  await expect(solution(other)).toHaveValue(local);
  other.once('dialog', (d) => d.accept());
  await button(other, 'Recarregar rascunho da conta').click();
  await expect(solution(other)).toHaveValue(winner);
  checks.push(
    'Real 409 from concurrent browser sessions preserves editor; cancel keeps local source; confirmed reload restores winner'
  );
  step = 'offline';
  await a.context().setOffline(true);
  const offline = winner + '\n// offline edit';
  await solution(a).fill(offline);
  await button(a, 'Salvar rascunho').click();
  await expect(a.getByRole('alert')).toContainText('conexão');
  await expect(solution(a)).toHaveValue(offline);
  await a.context().setOffline(false);
  await button(a, 'Tentar novamente').click();
  await saved(a);
  await a.reload();
  await expect(solution(a)).toHaveValue(offline);
  checks.push(
    'Network failure retains source, explicit retry persists and refresh restores it'
  );
  step = 'navigation';
  await solution(a).fill(offline + '\n// navigation guard');
  a.once('dialog', (d) => d.dismiss());
  await a
    .getByRole('link', { name: 'Voltar ao catálogo', exact: true })
    .click();
  await expect(solution(a)).toHaveValue(offline + '\n// navigation guard');
  await solution(a).fill(offline);
  await a
    .getByRole('link', { name: 'Voltar ao catálogo', exact: true })
    .click();
  await a.getByRole('link', { name: 'Visão geral', exact: true }).click();
  await expect(
    a.getByRole('link', { name: 'Retomar rascunho', exact: true })
  ).toHaveAttribute('href', new RegExp(challenge.id));
  await capture(a, root + '/dashboard.png');
  await a.getByRole('link', { name: 'Retomar rascunho', exact: true }).click();
  await expect(solution(a)).toHaveValue(offline);
  await capture(a, root + '/workspace.png');
  checks.push(
    'Cancelled unsaved navigation keeps source; dashboard resumes actual latest draft'
  );
  step = 'education-access';
  const roles = {};
  for (const [role, page] of [
    ['TEACHER', a],
    ['STUDENT', student]
  ]) {
    const w = await api(page, '/education/workspace');
    roles[role] = {
      status: w.status,
      roles: w.data.memberships?.map((m) => m.role) ?? []
    };
  }
  report.educationAccess = roles;
  assert.deepEqual(errors, []);
  report.standardAcceptance = 'PASS';
  report.educationRegression = 'NOT_EXECUTED';
} catch (error) {
  report.standardAcceptance = 'FAIL';
  report.failedStep = step;
  report.error = sanitize(error.message);
  process.exitCode = 1;
} finally {
  for (const c of contexts) await c.close();
  await browser.close();
  await secondBrowser?.close();
  await writeFile(
    root + '/report.json',
    JSON.stringify(report, null, 2) + '\n'
  );
  console.log(JSON.stringify(report, null, 2));
}
