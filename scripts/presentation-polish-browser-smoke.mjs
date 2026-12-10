import assert from 'node:assert/strict';
import { chromium, expect as baseExpect } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const expect = baseExpect.configure({ timeout: 30000 });
const origin = 'http://127.0.0.1:5173', root = process.env.POLISH_REPORT_DIRECTORY || 'output/playwright/presentation-polish';
await mkdir(root, { recursive: true });
if (process.env.HOSTED_ACCOUNTS_FILE) process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE);
const secrets = Object.entries(process.env).filter(([key]) => key.startsWith('TEST_')).map(([, value]) => value).filter(Boolean);
const clean = value => secrets.reduce((text, secret) => text.split(secret).join('[redacted]'), String(value));
const browser = await chromium.launch({ channel: 'chrome' }), checks = [], errors = [], consoleErrors = [], forbiddenRequests = [], comparisons = [];
let stage = 'approved-home', expectedStorageFailure = false;
const button = (p, name) => p.getByRole('button', { name, exact: true });
async function page(ctx, connected = false) {
  const p = await ctx.newPage();
  if (connected && process.env.POLISH_CLOCK_OFFSET_MS) await p.clock.setSystemTime(new Date(Date.now() + Number(process.env.POLISH_CLOCK_OFFSET_MS)));
  p.on('pageerror', error => errors.push(clean(error.message)));
  p.on('console', message => { if (message.type() === 'error' && !expectedStorageFailure) consoleErrors.push(clean(message.text())); });
  p.on('request', request => { if (/^\/api\/v1\/(matches|matchmaking|community)(\/|$)/.test(new URL(request.url()).pathname)) forbiddenRequests.push({ method: request.method(), path: new URL(request.url()).pathname }); });
  return p;
}
async function capture(p, name) { await p.evaluate(async () => { await document.fonts.ready; window.scrollTo(0,0); }); await p.mouse.move(0, 0); await p.screenshot({ path: root + '/' + name + '.png', fullPage: true, mask: [p.locator('.app-account[open] .app-account-panel')] }); }
async function go(p, path) { await p.goto(origin + path); await expect(p.locator('main h1')).toBeVisible(); }
async function nav(p, name) { const menu = button(p, 'Menu'); if (await menu.isVisible()) await menu.click(); await p.getByRole('navigation', { name: 'Navegação principal', exact: true }).getByRole('link', { name, exact: true }).click(); }
async function shell(p, width) {
  const metrics = await p.evaluate(() => ({ header: document.querySelector('.app-header').getBoundingClientRect().height, sidebar: document.querySelector('.app-sidebar').getBoundingClientRect().width, background: getComputedStyle(document.querySelector('.standard-shell')).backgroundColor, overflow: document.documentElement.scrollWidth > innerWidth }));
  assert.equal(metrics.header, 64); if (width > 900) assert.equal(metrics.sidebar, 216); assert.equal(metrics.background, 'rgb(24, 24, 26)'); assert.equal(metrics.overflow, false); await expect(p.locator('.home-demo-badge')).toHaveCount(1); await expect(p.locator('.app-demo-indicator')).toHaveCount(0);
}
async function ask(p, title, body, code = '') {
  await button(p, 'Nova pergunta').click(); await expect(p.getByLabel('Título', { exact: true })).toBeFocused(); await p.getByLabel('Título', { exact: true }).fill(title); await p.getByLabel('Contexto da pergunta', { exact: true }).fill(body);
  if (code) { await p.getByText('Adicionar código à pergunta (opcional)', { exact: true }).click(); await p.getByLabel('Código da pergunta', { exact: true }).fill(code); }
  await button(p, 'Publicar na demonstração').click(); await expect(p.locator('.community-thread h2')).toHaveText(title);
}
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' }), p = await page(ctx);
  await go(p, '/home?mode=preview'); await capture(p, 'home-1440');
  const homeSame = (await readFile(root + '/before-home-1440.png')).equals(await readFile(root + '/home-1440.png')); comparisons.push({ page: 'approved Home desktop', pngIdentical: homeSame }); assert.ok(homeSame, 'Approved Home changed');
  await go(p, '/education?mode=preview'); await capture(p, 'education-1440'); const educationSame = (await readFile(root + '/before-education-1440.png')).equals(await readFile(root + '/education-1440.png')); comparisons.push({ page: 'Education desktop', pngIdentical: educationSame }); assert.ok(educationSame, 'Education changed');
  checks.push('Approved Home and Education desktop PNGs identical to pre-polish captures');
  for (const width of [1920,1440,1024,768,390,320]) {
    await p.setViewportSize({ width, height: width < 800 ? 1440 : 900 });
    for (const path of ['/home?mode=preview','/practice?mode=preview','/collections?mode=preview','/practice?draft=with&mode=preview','/profile?mode=preview','/arena?mode=preview','/community?mode=preview']) { await go(p, path); await shell(p, width); }
  }
  checks.push('Every Standard area: identical 216px sidebar/64px header, charcoal background and one demo badge at all six widths; no horizontal overflow');

  stage = 'arena'; await p.setViewportSize({ width: 1440, height: 900 }); await go(p, '/arena?mode=preview'); await capture(p, 'arena-preparation-1440'); await expect(p.getByText('Aguardando simulação', { exact: true })).toBeVisible();
  await button(p, 'Simular confirmação do oponente').click(); await expect(p.getByText('Confirmação simulada', { exact: true })).toBeVisible(); await button(p, 'Entrar no desafio demonstrativo').click();
  await expect(p.locator('.monaco-editor')).toBeVisible(); await capture(p, 'arena-challenge-1440'); await p.locator('.monaco-editor').click(); await p.keyboard.press('Control+End'); await p.keyboard.type('\n// edição demonstrativa'); await button(p, 'Usar editor de texto').click(); const textarea = p.getByRole('textbox', { name: 'Código da solução', exact: true }); await expect(textarea).toHaveValue(/edição demonstrativa/);
  p.once('dialog', dialog => dialog.dismiss()); await nav(p, 'Início'); await expect(p.locator('.arena-demo-page')).toHaveAttribute('data-phase', 'arena'); await expect(textarea).toHaveValue(/edição demonstrativa/);
  await button(p, 'Usar Monaco').click(); await expect(p.locator('.monaco-editor')).toBeVisible(); await button(p, 'Usar editor de texto').click(); await expect(textarea).toHaveValue(/edição demonstrativa/);
  await button(p, 'Simular encerramento').click(); await expect(p.getByRole('heading', { name: 'Demonstração encerrada', exact: true })).toBeVisible(); await capture(p, 'arena-completion-1440');
  p.once('dialog', dialog => dialog.dismiss()); await p.getByRole('link', { name: 'Voltar ao Início', exact: true }).click(); await expect(p.locator('.arena-completion')).toBeVisible();
  p.once('dialog', dialog => dialog.accept()); await button(p, 'Reiniciar demonstração da Arena').click(); await expect(p.locator('.arena-demo-page')).toHaveAttribute('data-phase', 'lobby');
  checks.push('Arena preparation/readiness → automatic desktop Monaco editing → fallback/Monaco exact text → unsaved navigation cancel → completion preserving text → guarded restart; no verdict or execution');

  stage = 'community'; await go(p, '/community?mode=preview'); await expect(p.getByLabel('Título', { exact: true })).toHaveCount(0); await expect(p.locator('.community-empty')).toBeVisible(); await capture(p, 'community-empty-1440');
  const title = 'Como percorrer um array de trás para frente?';
  await ask(p, title, 'Quero entender a ordem dos índices sem alterar o array original.', 'const valores = [1, 2, 3];'); assert.equal(await p.locator('.community-thread img,.community-thread script').count(), 0); assert.equal(await p.evaluate(() => window.__polishXss), undefined);
  const respondent = await page(ctx); await respondent.goto(origin + '/community?mode=preview'); await respondent.getByLabel('Identidade da demonstração', { exact: true }).selectOption('demo-bruno'); await respondent.locator('.community-questions li button').first().click();
  await respondent.getByLabel('Resposta', { exact: true }).fill('Comece pelo último índice e diminua até zero.'); await button(respondent, 'Responder na demonstração').click(); await expect(button(respondent, 'Marcar como útil')).toHaveCount(0); await button(p, 'Marcar como útil').click(); await expect(respondent.locator('.community-helpful')).toBeVisible(); await capture(p, 'community-thread-1440');
  await button(p, '← Todas as perguntas').click(); await expect(p.locator('.community-questions li')).toHaveCount(1); await expect(p.locator('.discussion-state')).toContainText('1 resposta'); await expect(p.locator('.discussion-state')).toContainText('Resposta útil'); await capture(p, 'community-list-1440');
  await p.getByLabel('Filtrar perguntas', { exact: true }).selectOption('unanswered'); await expect(p.locator('.community-questions li')).toHaveCount(0); await button(p, 'Limpar filtros').click(); await p.getByLabel('Buscar perguntas', { exact: true }).fill('TRAS'); await expect(p.locator('.community-questions li')).toHaveCount(1); await p.getByLabel('Buscar perguntas', { exact: true }).fill('');
  await button(p, 'Nova pergunta').click(); await p.getByLabel('Título', { exact: true }).fill('Texto ainda não publicado'); await p.getByLabel('Contexto da pergunta', { exact: true }).fill('Preciso preservar este texto.'); p.once('dialog', dialog => dialog.dismiss()); await nav(p, 'Início'); await expect(p.getByLabel('Título', { exact: true })).toHaveValue('Texto ainda não publicado');
  await p.evaluate(() => { window.__originalSet = Storage.prototype.setItem; Storage.prototype.setItem = function(key, value) { if (key === 'devleague:community-demo:v1') throw new DOMException('', 'QuotaExceededError'); return window.__originalSet.call(this,key,value); }; });
  await button(p, 'Publicar na demonstração').click(); await expect(p.getByRole('alert')).toBeVisible(); await expect(p.getByLabel('Título', { exact: true })).toHaveValue('Texto ainda não publicado'); assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('devleague:community-demo:v1')).questions.length), 1);
  await p.evaluate(() => { Storage.prototype.setItem = window.__originalSet; delete window.__originalSet; }); await button(p, 'Tentar novamente').click(); p.once('dialog', dialog => dialog.accept()); await button(p, 'Voltar às perguntas').click();
  checks.push('Community starts with real empty list; deliberate question/code creation, independent tab identity, reply/helpful ownership, live actual counts, accent-insensitive search/filter, inert markup, storage failure and unsaved-text protection');

  stage = 'responsive-stages';
  for (const width of [1920,1440,1024,768,390,320]) {
    await p.setViewportSize({ width, height: width < 800 ? 1440 : 900 }); await go(p, '/home?mode=preview'); if ([390,320].includes(width)) await capture(p, 'home-' + width);
    await go(p, '/arena?mode=preview'); await capture(p, 'arena-preparation-' + width); await button(p, 'Simular confirmação do oponente').click(); await button(p, 'Entrar no desafio demonstrativo').click();
    if (width >= 1024) await expect(p.locator('.monaco-editor')).toBeVisible(); else await expect(p.getByRole('textbox', { name: 'Código da solução', exact: true })).toBeVisible(); await shell(p, width); await capture(p, 'arena-challenge-' + width); await button(p, 'Simular encerramento').click(); await capture(p, 'arena-completion-' + width);
    await go(p, '/community?mode=preview'); await shell(p, width); await capture(p, 'community-list-' + width); await p.locator('.community-questions li button').first().click(); await expect(p.locator('.community-helpful')).toBeVisible(); await shell(p, width); await capture(p, 'community-thread-' + width);
  }
  await p.setViewportSize({ width: 390, height: 1000 }); await go(p, '/community?mode=preview'); await button(p, 'Menu').click(); await p.getByRole('navigation', { name: 'Navegação principal', exact: true }).getByRole('link', { name: 'Arena', exact: true }).focus(); await p.keyboard.press('Escape'); await expect(button(p, 'Menu')).toBeFocused(); await button(p, 'Menu').click(); await p.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Education', exact: true }).click(); await expect(p.locator('.edu-demo-bar')).toBeVisible(); await p.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Standard', exact: true }).click(); await expect(p.locator('.community-page')).toBeVisible();
  await p.emulateMedia({ reducedMotion: 'reduce' }); assert.equal(await button(p, 'Nova pergunta').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  const isolated = await browser.newContext(), empty = await page(isolated); await empty.goto(origin + '/community?mode=preview'); await expect(empty.locator('.community-questions li')).toHaveCount(0);
  const payload = '<img src=x onerror="window.__polishXss=1">';
  await ask(empty, 'Texto inerte', payload, payload); await expect(empty.locator('.community-code')).toContainText(payload); assert.equal(await empty.locator('.community-thread img,.community-thread script').count(), 0); assert.equal(await empty.evaluate(() => window.__polishXss), undefined);
  await isolated.close(); await respondent.close(); await ctx.close();
  checks.push('Six-width screenshots: Arena every phase, Community list/thread and Home; mobile drawer/Escape, Education switch/back, reduced motion and fresh-context isolation');

  stage = 'connected';
  if (!process.env.TEST_STUDENT_EMAIL || !process.env.TEST_TEACHER_EMAIL) throw Error('Existing private synthetic accounts are required for connected verification');
  for (const role of ['STUDENT','TEACHER']) {
    const real = await browser.newContext({ viewport: { width: 1440, height: 900 } }), r = await page(real, true); await r.goto(origin + '/home'); await r.getByLabel('E-mail', { exact: true }).fill(process.env[`TEST_${role}_EMAIL`]); await r.getByLabel('Senha', { exact: true }).fill(process.env[`TEST_${role}_PASSWORD`]); await button(r, 'Entrar').click(); await expect(r.locator('.activity-center')).toBeVisible({ timeout: 90000 });
    await nav(r, 'Arena'); await expect(r.getByText('Partidas online indisponíveis neste piloto', { exact: true })).toBeVisible(); await expect(r.locator('.arena-demo-page')).toHaveCount(0); await nav(r, 'Comunidade'); await expect(r.locator('.community-questions')).toHaveCount(0); await expect(r.getByRole('link', { name: 'Abrir demonstração da comunidade', exact: true })).toBeVisible();
    await nav(r, 'Praticar'); await r.locator('.library-rows a').first().click(); const text = r.getByRole('textbox', { name: 'Código da solução', exact: true }); await expect(text).toBeVisible(); const original = await text.inputValue(); await text.fill(original + '\n// teste local não salvo'); r.once('dialog', dialog => dialog.dismiss()); await r.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Education', exact: true }).click(); await expect(text).toHaveValue(original + '\n// teste local não salvo'); await text.fill(original);
    await r.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Education', exact: true }).click(); await expect(r.locator('.classroom-home')).toBeVisible(); await r.reload(); await expect(r.locator('.classroom-home')).toBeVisible(); const tab = await page(real, true); await tab.goto(origin + '/home'); await expect(tab.locator('.activity-center')).toBeVisible(); await expect(tab.locator('.home-demo-badge')).toHaveCount(0);
    await r.locator('.app-account summary').click(); await button(r, 'Sair da conta').click(); await expect(tab.getByLabel('E-mail', { exact: true })).toBeVisible(); await real.close();
  }
  checks.push('Real student/teacher sessions: connected Arena unavailable and Community without fake posts, shared Education/session/refresh/new tab/logout; unsaved practice guard and original text restored without remote writes');
  assert.deepEqual(errors, []); assert.deepEqual(consoleErrors, []); assert.deepEqual(forbiddenRequests, []);
  const report = { result:'PASS', checks, comparisons, errors, consoleErrors, forbiddenRequests, connectedClockOffsetMs:Number(process.env.POLISH_CLOCK_OFFSET_MS || 0), condition:'Windows unchanged; only connected Playwright pages aligned to server time if offset provided', remoteWrites:false };
  await writeFile(root + '/report.json', JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
} catch (error) { const report = { result:'FAIL', stage, error:clean(error.message), checks, comparisons, errors, consoleErrors, forbiddenRequests }; await writeFile(root + '/report.json', JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2)); process.exitCode=1; }
finally { await browser.close(); }
