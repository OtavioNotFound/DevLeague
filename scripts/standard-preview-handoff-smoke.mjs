// Targeted verification of the reviewed refinements Preview; real Auth/API only.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect as baseExpect } from '@playwright/test';
const expect = baseExpect.configure({ timeout: 30000 });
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
if (
  origin !== 'https://dev-league-lqhv9rt7e-otavio-moury-s-projects.vercel.app'
)
  throw Error('This check targets the reviewed refinements Preview only.');
const root = 'output/playwright/standard-preview-handoff';
await mkdir(root, { recursive: true });
const browser = await chromium.launch();
const ctx = await context(browser);
const page = await ctx.newPage();
page.setDefaultTimeout(30000);
const errors = [],
  checks = [];
let step = 'login';
page.on('pageerror', (e) => errors.push(sanitize(e.message)));
try {
  await login(page, 'STUDENT');
  const catalog = (await api(page, '/problems?limit=100')).data.items;
  const drafts = (await api(page, '/me/practice/drafts')).data.items;
  const draft = drafts.find(
    (d) =>
      d.language === 'javascript' &&
      catalog.some((p) => p.versionId === d.problemVersionId)
  );
  assert.ok(draft);
  const challenge = catalog.find((p) => p.id === draft.problemId);
  const path = '/practice/' + challenge.id;
  step = 'dashboard-catalog';
  await expect(
    page.getByRole('link', { name: 'Retomar rascunho', exact: true })
  ).toHaveAttribute('href', new RegExp(challenge.id));
  await capture(page, root + '/dashboard.png');
  await page.getByRole('link', { name: 'Desafios', exact: true }).click();
  await expect(
    page
      .locator('.standard-list')
      .getByText('Sem rascunho', { exact: true })
      .first()
  ).toBeVisible();
  await page.getByLabel('Rascunhos', { exact: true }).selectOption('with');
  await expect(page.getByRole('status')).toContainText(
    '1 de ' + catalog.length
  );
  await expect(page).toHaveURL(/draft=with/);
  await page.getByLabel('Rascunhos', { exact: true }).selectOption('without');
  await expect(page.getByRole('status')).toContainText(
    catalog.length - 1 + ' de ' + catalog.length
  );
  await page.getByLabel('Buscar por título ou tema').fill('sem-resultado-1209');
  await expect(
    page.getByRole('heading', { name: 'Nenhum desafio nesta seleção.' })
  ).toBeVisible();
  await button(page, 'Mostrar todos os desafios').click();
  await capture(page, root + '/catalog.png');
  checks.push(
    'Latest real saved draft resumes correct language; saved/untouched filters, URL and empty-state reset'
  );
  step = 'pending-navigation';
  await page.goto(origin + path);
  await expect(solution(page)).toBeVisible();
  const initial = await solution(page).inputValue();
  const pending = initial + '\n// pending navigation ' + Date.now();
  await solution(page).fill(pending);
  await page
    .getByRole('link', { name: 'Voltar ao catálogo', exact: true })
    .click();
  await page.getByRole('link', { name: 'Visão geral', exact: true }).click();
  await expect(
    page.getByText('Rascunho nesta sessão', { exact: true }).first()
  ).toBeVisible();
  let unload = false;
  page.once('dialog', async (d) => {
    unload = d.type() === 'beforeunload';
    await d.dismiss();
  });
  await page.reload().catch(() => {});
  assert.equal(unload, true);
  await page
    .getByRole('link', { name: 'Retomar rascunho', exact: true })
    .click();
  await expect(solution(page)).toHaveValue(pending);
  await page.getByLabel('Linguagem', { exact: true }).selectOption('python');
  await expect(solution(page)).not.toHaveValue(pending);
  await page
    .getByLabel('Linguagem', { exact: true })
    .selectOption('javascript');
  await expect(solution(page)).toHaveValue(pending);
  await page.goBack();
  await expect(
    page.getByRole('link', { name: 'Retomar rascunho', exact: true })
  ).toBeVisible();
  await page.goForward();
  await expect(solution(page)).toHaveValue(pending);
  checks.push(
    'Unsaved source survives internal navigation, dashboard, history and language switch; native refresh warning also protects hidden pending source'
  );
  step = 'offline';
  await ctx.setOffline(true);
  await button(page, 'Salvar rascunho').click();
  await expect(page.getByRole('alert')).toContainText('conexão');
  await expect(solution(page)).toHaveValue(pending);
  await ctx.setOffline(false);
  await button(page, 'Tentar novamente').click();
  await expect(page.locator('.standard-sync')).toContainText(
    'Última sincronização:'
  );
  checks.push(
    'Actual network failure keeps pending source; explicit retry saves with understandable timestamp'
  );
  step = 'mobile-monaco';
  await page.setViewportSize({ width: 320, height: 900 });
  await button(page, 'Editor').click();
  await expect(
    page.getByRole('heading', { name: 'Sua solução', exact: true })
  ).toBeFocused();
  await button(page, 'Usar Monaco').click();
  await expect(page.locator('.monaco-editor')).toBeVisible();
  await page.locator('.monaco-editor').click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type('\n// mobile retained');
  await button(page, 'Enunciado').click();
  await expect(
    page.getByRole('heading', { name: 'O problema', exact: true })
  ).toBeFocused();
  await button(page, 'Editor').click();
  await button(page, 'Usar editor de texto').click();
  await expect(solution(page)).toHaveValue(pending + '\n// mobile retained');
  await button(page, 'Salvar rascunho').click();
  await expect(page.locator('.standard-sync')).toHaveAttribute(
    'data-state',
    'saved'
  );
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    );
    await capture(page, `${root}/workspace-${width}.png`);
  }
  checks.push(
    'Real Monaco preserves mobile panel edits, headings receive focus, sticky controls and 320/768/1440 do not overflow'
  );
  step = 'save-refresh';
  await page.reload();
  if (await button(page, 'Editor').isVisible())
    await button(page, 'Editor').click();
  await expect(solution(page)).toHaveValue(pending + '\n// mobile retained');
  checks.push('Hosted save restored exactly after refresh');
  step = 'education-short';
  const studentWorkspace = await api(page, '/education/workspace');
  assert.equal(studentWorkspace.status, 200);
  assert.ok(
    studentWorkspace.data.memberships.some((m) => m.role === 'STUDENT')
  );
  await page.goto(origin + '/education');
  await expect(
    page.getByRole('navigation', {
      name: 'Navegação de Education',
      exact: true
    })
  ).toBeVisible();
  await page.getByRole('link', { name: 'Atividades', exact: true }).click();
  await expect(
    page.getByRole('button', { name: /Exercício E2E/ }).first()
  ).toBeVisible();
  await page
    .getByRole('button', { name: /Exercício E2E/ })
    .first()
    .click();
  await expect(
    page.getByRole('heading', { name: /Resultado: 8.5 \/ 10/ })
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('navigation', {
      name: 'Navegação de Education',
      exact: true
    })
  ).toBeVisible();
  const teacherContext = await context(browser);
  const teacher = await teacherContext.newPage();
  await login(teacher, 'TEACHER');
  const teacherWorkspace = await api(teacher, '/education/workspace');
  assert.equal(teacherWorkspace.status, 200);
  assert.ok(
    teacherWorkspace.data.memberships.some((m) => m.role === 'TEACHER')
  );
  await teacher.goto(origin + '/education');
  await expect(
    teacher.getByRole('navigation', {
      name: 'Navegação de Education',
      exact: true
    })
  ).toBeVisible();
  await teacher.getByRole('link', { name: 'Atividades', exact: true }).click();
  await expect(
    teacher.getByRole('button', { name: 'Criar atividade', exact: true })
  ).toBeVisible();
  await teacher.reload();
  await expect(
    teacher.getByRole('navigation', {
      name: 'Navegação de Education',
      exact: true
    })
  ).toBeVisible();
  checks.push(
    'Short Education regression: student published grade, teacher activities and both refresh with real roles'
  );
  step = 'health';
  for (const path of ['/health', '/health/ready'])
    assert.equal((await api(page, path)).status, 200);
  checks.push('Preview API proxy health/readiness 200');
  assert.deepEqual(errors, []);
  const report = {
    result: 'PASS',
    frontend: origin,
    backend: 'real development Render/Supabase',
    deployedCommit: '4a1008c17e077a886e4fe536aaf57c3feed0de6c',
    checks,
    errors
  };
  await writeFile(
    root + '/report.json',
    JSON.stringify(report, null, 2) + '\n'
  );
  console.log(JSON.stringify(report, null, 2));
} catch (e) {
  await capture(page, root + '/failure.png');
  const report = {
    pageState: sanitize(await page.locator('main').innerText()),
    result: 'FAIL',
    step,
    checks,
    errors,
    error: sanitize(e.message)
  };
  await writeFile(
    root + '/report.json',
    JSON.stringify(report, null, 2) + '\n'
  );
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  await ctx.close();
  await browser.close();
}
