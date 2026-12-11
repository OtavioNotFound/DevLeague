// Isolated presentation rehearsal: no real account, no API calls, no persistent browser profile.
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const origin = process.env.TEST_FRONTEND_ORIGIN || 'http://127.0.0.1:5173';
assert.ok(['http://127.0.0.1:5173', 'http://localhost:5173'].includes(origin) || /^https:\/\/dev-league-[a-z0-9]+-otavio-moury-s-projects\.vercel\.app$/.test(origin));
const root = process.env.DEMO_REPORT_DIRECTORY || 'output/playwright/cloud-checkpoint/demo';
await mkdir(root, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' });
const checks = [], errors = [], apiRequests = [], assetFailures = [];
let stage = 'protected-access';
const button = (p, name) => p.getByRole('button', { name, exact: true });
async function page() {
  const p = await context.newPage();
  p.on('pageerror', error => errors.push(error.message));
  p.on('response', response => { if (new URL(response.url()).origin === origin && response.url().includes('/assets/') && response.status() >= 400) assetFailures.push({ status: response.status(), path: new URL(response.url()).pathname }); });
  return p;
}
try {
  if (process.env.VERCEL_PREVIEW_ACCESS_FILE) {
    const access = JSON.parse(await readFile(process.env.VERCEL_PREVIEW_ACCESS_FILE, 'utf8'));
    assert.equal(new URL(access.url).origin, origin);
    const bootstrap = await context.newPage();
    try { await bootstrap.goto(access.url); } catch { throw Error('Protected access failed'); }
    await bootstrap.close();
  }
  await context.route('**/api/**', route => { apiRequests.push(new URL(route.request().url()).pathname); return route.abort(); });
  const p = await page();
  stage = 'home-standard';
  await p.goto(origin + '/dashboard?mode=preview');
  await expect(p.locator('.library-rows')).toBeVisible({ timeout: 30000 });
  await p.goto(origin + '/home?mode=preview');
  await expect(p.getByRole('heading', { name: 'Central de atividades', exact: true })).toBeVisible();
  await p.screenshot({ path: root + '/home-1440.png', fullPage: true });
  await p.goto(origin + '/practice?mode=preview');
  await p.locator('.standard-list a').first().click();
  const solution = p.getByRole('textbox', { name: 'Código da solução', exact: true });
  const source = 'function custoTotal(quantidade, preco) { return quantidade * preco; }\n// ensaio sintético da apresentação';
  await solution.fill(source);
  await button(p, 'Usar Monaco').click();
  await expect(p.locator('.monaco-editor')).toBeVisible();
  await button(p, 'Usar editor de texto').click();
  await expect(solution).toHaveValue(source);
  await button(p, 'Salvar rascunho').click();
  await p.reload();
  await expect(solution).toHaveValue(source);
  checks.push('Dashboard direto, prática, Monaco/fallback e rascunho exato após refresh; persistência apenas local');
  stage = 'synthetic-discussion';
  await p.goto(origin + '/community?mode=preview');
  await expect(p.locator('.community-empty')).toBeVisible();
  await button(p, 'Nova pergunta').click();
  await p.getByLabel('Título', { exact: true }).fill('Como percorrer um array de trás para frente?');
  await p.getByLabel('Contexto da pergunta', { exact: true }).fill('Exemplo sintético: quero visitar os índices sem alterar o array original.');
  await button(p, 'Publicar na demonstração').click();
  const reply = await page();
  await reply.goto(origin + '/community?mode=preview');
  await reply.getByLabel('Identidade da demonstração', { exact: true }).selectOption('demo-bruno');
  await reply.locator('.community-questions li button').first().click();
  await reply.getByLabel('Resposta', { exact: true }).fill('Comece em valores.length - 1 e diminua o índice até zero. Assim o array original permanece intacto.');
  await button(reply, 'Responder na demonstração').click();
  await button(p, 'Marcar como útil').click();
  await expect(reply.locator('.community-helpful')).toBeVisible();
  for (const width of [1440, 390, 320]) {
    await p.setViewportSize({ width, height: width < 800 ? 1440 : 900 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.screenshot({ path: root + '/synthetic-discussion-' + width + '.png', fullPage: true });
  }
  checks.push('Discussão sintética criada pela UI, resposta de outra identidade e marcação útil; nenhuma conta real');
  stage = 'arena';
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(origin + '/arena?mode=preview');
  await expect(p.getByText('Aguardando simulação', { exact: true })).toBeVisible();
  await p.screenshot({ path: root + '/arena-preparation-1440.png', fullPage: true });
  await button(p, 'Simular confirmação do oponente').click();
  await button(p, 'Entrar no desafio demonstrativo').click();
  await expect(p.locator('.monaco-editor')).toBeVisible();
  await p.locator('.monaco-editor').click();
  await p.keyboard.press('Control+End');
  await p.keyboard.type('\n// ensaio da Arena');
  await button(p, 'Usar editor de texto').click();
  await expect(p.getByRole('textbox', { name: 'Código da solução', exact: true })).toHaveValue(/ensaio da Arena/);
  await p.screenshot({ path: root + '/arena-editor-1440.png', fullPage: true });
  await button(p, 'Simular encerramento').click();
  await expect(p.getByRole('heading', { name: 'Demonstração encerrada', exact: true })).toBeVisible();
  await p.screenshot({ path: root + '/arena-completion-1440.png', fullPage: true });
  p.once('dialog', dialog => dialog.accept());
  await button(p, 'Reiniciar demonstração da Arena').click();
  await expect(p.locator('.arena-demo-page')).toHaveAttribute('data-phase', 'lobby');
  checks.push('Arena demo: confirmação, Monaco/edit/fallback, encerramento e reinício; nenhuma chamada API, execução ou resultado competitivo');
  stage = 'education';
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(origin + '/education?mode=preview');
  await expect(p.locator('.classroom-home')).toBeVisible();
  await expect(button(p, 'Criar atividade')).toBeVisible();
  await button(p, 'Aluno').click();
  await expect(p.locator('.classroom-home')).toBeVisible();
  await expect(p.getByRole('navigation', { name: 'Navegação de Education', exact: true }).getByRole('link', { name: 'Entregas e feedback', exact: true })).toHaveCount(0);
  checks.push('Education demo professor/aluno, navegação por papel e rota direta; dados fictícios explicitamente isolados');
  assert.deepEqual(apiRequests, []); assert.deepEqual(errors, []); assert.deepEqual(assetFailures, []);
  if (!process.env.VERCEL_PREVIEW_ACCESS_FILE) {
    const fresh = await browser.newContext(), empty = await fresh.newPage();
    await empty.goto(origin + '/community?mode=preview');
    await expect(empty.locator('.community-empty')).toBeVisible();
    await fresh.close();
  }
  await writeFile(root + '/report.json', JSON.stringify({ result: 'PASS', origin, checks, errors, apiRequests, assetFailures, realAccountsUsed: false }, null, 2));
  console.log(JSON.stringify({ result: 'PASS', checks, apiRequests, assetFailures }, null, 2));
} catch (error) {
  const report = { result: 'FAIL', stage, error: stage === 'protected-access' ? 'Protected access failed' : error.message, checks, errors, apiRequests, assetFailures };
  await writeFile(root + '/report.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2)); process.exitCode = 1;
} finally { await browser.close(); }
