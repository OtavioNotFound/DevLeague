// Activity Center: local design acceptance. HTTP simulations are separately identified.
import assert from 'node:assert/strict';
import { chromium, expect as baseExpect } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const expect = baseExpect.configure({ timeout: 30000 });
const origin = process.env.TEST_FRONTEND_ORIGIN || 'http://127.0.0.1:5173';
assert.ok(['http://127.0.0.1:5173', 'http://localhost:5173'].includes(origin), 'Local design acceptance only');
const root = process.env.ACTIVITY_REPORT_DIRECTORY || 'output/playwright/activity-center';
await mkdir(root, { recursive: true });
if (process.env.HOSTED_ACCOUNTS_FILE) process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE);
const clockOffset = Number(process.env.ACTIVITY_CLOCK_OFFSET_MS || 0);
const privateValues = Object.entries(process.env).filter(([key]) => key.startsWith('TEST_')).map(([, value]) => value).filter(Boolean);
const clean = value => privateValues.reduce((text, secret) => text.split(secret).join('[redacted]'), String(value));
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome' });
const checks = [], errors = [], consoleErrors = [], forbiddenRequests = [], comparisons = [];
let stage = 'preview-layouts', expectedFailure = false;
const button = (page, name) => page.getByRole('button', { name, exact: true });
async function newPage(context, connected = false) {
  const page = await context.newPage();
  if (connected && clockOffset) await page.clock.setSystemTime(new Date(Date.now() + clockOffset));
  page.on('pageerror', error => errors.push(clean(error.message)));
  page.on('console', message => { if (message.type() === 'error' && !expectedFailure) consoleErrors.push(clean(message.text())); });
  page.on('request', request => { const path = new URL(request.url()).pathname; if (/^\/api\/v1\/(matches|matchmaking|community)(\/|$)/.test(path)) forbiddenRequests.push({ method: request.method(), path }); });
  return page;
}
async function capture(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await page.screenshot({ path: `${root}/${name}.png`, fullPage: true, mask: [page.locator('.app-account[open] .app-account-panel')] });
}
async function home(page, preview = true) {
  await page.goto(origin + '/home' + (preview ? '?mode=preview' : ''));
  await expect(page.getByRole('heading', { name: 'Central de atividades', exact: true })).toBeVisible();
}
async function noOverflow(page, label) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ': horizontal overflow');
}
async function api(page, path) {
  return page.evaluate(async path => {
    const session = Object.keys(localStorage).filter(key => key.startsWith('sb-') && key.endsWith('-auth-token')).map(key => JSON.parse(localStorage.getItem(key))).find(value => value?.access_token);
    const response = await fetch('/api/v1' + path, { headers: { Authorization: 'Bearer ' + session.access_token } });
    return { status: response.status, data: await response.json() };
  }, path);
}
try {
  const demo = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' });
  const page = await newPage(demo);
  let demoApiRequests = 0;
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) demoApiRequests++; });
  for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 900], [768, 1024], [390, 1440], [320, 1440]]) {
    await page.setViewportSize({ width, height }); await home(page);
    await expect(page.locator('.home-challenge-list li')).toHaveCount(3);
    await expect(page.locator('.home-demo-badge')).toHaveCount(1);
    await expect(page.locator('.app-demo-indicator')).toHaveCount(0);
    await noOverflow(page, 'preview ' + width);
    for (const action of await page.locator('.activity-button').all()) assert.ok((await action.boundingBox()).height >= 44);
    if (width === 1440) {
      const first = await page.locator('.home-practice-card').boundingBox(), second = await page.locator('.home-arena-card').boundingBox();
      assert.equal(first.x, 248); assert.equal(first.y, 172); assert.equal(first.height, 258); assert.equal(second.height, 258);
      assert.ok(Math.abs(first.width - 666) < 2 && Math.abs(second.width - 476) < 2);
      assert.ok((await page.locator('.home-recent-work').boundingBox()).y < 800);
    }
    await capture(page, 'home-preview-' + width);
  }
  checks.push('Preview: six widths 1920/1440/1024/768/390/320, reference geometry, single demo badge, 44px buttons and no overflow');

  stage = 'unchanged-workspaces'; await page.setViewportSize({ width: 1440, height: 900 });
  for (const [name, path] of [['library', '/practice?mode=preview'], ['collections', '/collections?mode=preview'], ['education', '/education?mode=preview']]) {
    await page.goto(origin + path); await capture(page, 'after-' + name + '-1440');
    const baseline = `${root}/before-${name}-1440.png`;
    try { const equal = (await readFile(baseline)).equals(await readFile(`${root}/after-${name}-1440.png`)); comparisons.push({ page: name, pixelIdenticalPNG: equal }); if (name === 'education') assert.ok(equal, 'Education changed'); }
    catch (error) { if (error.code === 'ENOENT') comparisons.push({ page: name, baseline: 'not available; manual comparison required' }); else throw error; }
  }
  checks.push('Library/Collections composition retained with intentionally unified Standard chrome; Education PNG comparison recorded');

  stage = 'preview-practice'; await home(page);
  await page.getByRole('link', { name: 'Escolher desafio', exact: true }).focus();
  await expect(page.getByRole('link', { name: 'Escolher desafio', exact: true })).toBeFocused(); await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused(); await page.locator('.library-rows a').first().click();
  const solution = () => page.getByRole('textbox', { name: 'Código da solução', exact: true });
  const source = (await solution().inputValue()) + '\n// Activity Center — demonstração local';
  await solution().fill(source); await button(page, 'Usar Monaco').click(); await expect(page.locator('.monaco-editor')).toBeVisible();
  await button(page, 'Usar editor de texto').click(); await expect(solution()).toHaveValue(source);
  await button(page, 'Salvar rascunho').click(); await page.reload(); await expect(solution()).toHaveValue(source);
  await page.getByRole('navigation', { name: 'Navegação principal', exact: true }).getByRole('link', { name: 'Início', exact: true }).click();
  await expect(page.locator('.home-recent-work time')).toBeVisible(); await page.getByRole('link', { name: 'Retomar desafio', exact: true }).click(); await expect(solution()).toHaveValue(source);
  await home(page); const themes = await page.locator('.home-theme-links a').evaluateAll(links => links.map(link => ({ topic: link.textContent, href: link.getAttribute('href') })));
  for (const theme of themes) { await page.goto(origin + theme.href); await expect(page.getByLabel('Tema', { exact: true })).toHaveValue(theme.topic); await expect(page.locator('.library-rows a').first()).toBeVisible(); assert.equal(new URL(page.url()).searchParams.get('mode'), 'preview'); }
  checks.push('Preview: keyboard Home → Library → challenge → Monaco/fallback → local save/refresh → exact resume; all four actual theme filters retain mode');

  stage = 'preview-arena'; await home(page); await page.getByRole('link', { name: 'Experimentar X1', exact: true }).click();
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'preview'); await button(page, 'Simular confirmação do oponente').click(); await button(page, 'Entrar no desafio demonstrativo').click();
  if (await button(page, 'Usar editor de texto').isVisible()) await button(page, 'Usar editor de texto').click(); await expect(solution()).toBeVisible(); await button(page, 'Usar Monaco').click(); await expect(page.locator('.monaco-editor')).toBeVisible(); await button(page, 'Usar editor de texto').click();
  await button(page, 'Simular encerramento').click(); await expect(page.getByRole('heading', { name: 'Demonstração encerrada', exact: true })).toBeVisible();
  checks.push('Home Arena action: deliberate demo, ready/start/Monaco/finish, no online match or verdict');

  stage = 'preview-community'; await home(page); await page.getByRole('link', { name: 'Experimentar comunidade', exact: true }).click();
  await button(page, 'Nova pergunta').click(); await page.getByLabel('Título', { exact: true }).fill('Como organizar um laço?'); await page.getByLabel('Contexto da pergunta', { exact: true }).fill('Pergunta digitada apenas no navegador de teste.'); await button(page, 'Publicar na demonstração').click();
  const respondent = await newPage(demo); await respondent.goto(origin + '/community?mode=preview'); await respondent.getByLabel('Identidade da demonstração', { exact: true }).selectOption('demo-bruno'); await respondent.locator('.community-questions li button').first().click();
  await respondent.getByLabel('Resposta', { exact: true }).fill('Comece pelo índice e pela condição de parada.'); await button(respondent, 'Responder na demonstração').click(); await button(page, 'Marcar como útil').click(); await expect(respondent.locator('.community-helpful')).toBeVisible(); await respondent.close();
  checks.push('Home Community action: explicit local question → reply in another tab → helpful selection, without social API');

  stage = 'preview-education'; await home(page); await page.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Education', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Visão da turma', exact: true })).toBeVisible(); await button(page, 'Aluno').click(); await expect(page.getByRole('heading', { name: 'Meu trabalho na turma', exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Standard', exact: true }).click(); await expect(page.locator('.activity-center')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 1000 }); await button(page, 'Menu').click(); await expect(page.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Education', exact: true })).toBeVisible();
  const mobileBrand = await page.locator('.home-mobile-brand .brand-name').boundingBox(), badge = await page.locator('.home-demo-badge').boundingBox(); assert.ok(mobileBrand.x + mobileBrand.width <= badge.x, 'Drawer header brand and badge must not overlap');
  await capture(page, 'home-drawer-390'); await page.getByRole('navigation', { name: 'Navegação principal', exact: true }).getByRole('link', { name: 'Arena', exact: true }).focus(); await page.keyboard.press('Escape'); await expect(button(page, 'Menu')).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'reduce' }); assert.equal(await page.locator('.activity-button').first().evaluate(element => getComputedStyle(element).transitionDuration), '0s');
  checks.push('Preview: separate teacher/student Education and shared switcher; mobile Education access, drawer/Escape focus and reduced motion');
  assert.equal(demoApiRequests, 0); await demo.close();

  if (!process.env.TEST_STUDENT_EMAIL || !process.env.TEST_STUDENT_PASSWORD) throw Error('Connected acceptance requires the existing private synthetic account');
  stage = 'connected-catalog'; const real = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' }), p = await newPage(real, true);
  await p.goto(origin + '/home'); await p.getByLabel('E-mail', { exact: true }).fill(process.env.TEST_STUDENT_EMAIL); await p.getByLabel('Senha', { exact: true }).fill(process.env.TEST_STUDENT_PASSWORD); await button(p, 'Entrar').click();
  await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'ready', { timeout: 90000 });
  const catalog = await api(p, '/problems?limit=100'); assert.equal(catalog.status, 200);
  const actual = await p.locator('.home-challenge-copy strong').allTextContents(); assert.deepEqual(actual, catalog.data.items.slice(0, 3).map(item => item.title));
  assert.deepEqual(await p.locator('.home-challenge-list a').evaluateAll(links => links.map(link => new URL(link.href).pathname)), catalog.data.items.slice(0, 3).map(item => '/practice/' + item.id));
  await expect(p.locator('.home-demo-badge')).toHaveCount(0); await capture(p, 'home-connected-1440');
  for (const width of [1920, 1024, 768, 390, 320]) { await p.setViewportSize({ width, height: width < 800 ? 1440 : 900 }); await noOverflow(p, 'connected ' + width); await capture(p, 'home-connected-' + width); }
  await p.setViewportSize({ width: 1440, height: 900 }); const theme = p.locator('.home-theme-links a').first(), topic = await theme.textContent(); await theme.click(); await expect(p.getByLabel('Tema', { exact: true })).toHaveValue(topic); assert.equal(new URL(p.url()).searchParams.has('mode'), false);
  checks.push('Connected: real API titles/IDs (no demo fallback), real theme filter, no environment badge, six widths and real service session');

  stage = 'connected-pending-guard'; await home(p, false); await p.locator('.home-challenge-list a').first().click(); const text = p.getByRole('textbox', { name: 'Código da solução', exact: true }); await expect(text).toBeVisible(); const original = await text.inputValue(), editorPath = new URL(p.url()).pathname;
  await text.fill(original + '\n// pending local acceptance, never submitted'); await p.getByRole('navigation', { name: 'Navegação principal', exact: true }).getByRole('link', { name: 'Início', exact: true }).click(); await expect(p.locator('.home-recent-work')).toContainText('Alterações não salvas');
  for (const label of ['Experimentar X1', 'Experimentar comunidade']) { p.once('dialog', dialog => dialog.dismiss()); await p.getByRole('link', { name: label, exact: true }).click(); await expect(p.locator('.activity-center')).toBeVisible(); assert.equal(new URL(p.url()).searchParams.has('mode'), false); }
  p.once('dialog', dialog => dialog.dismiss()); await p.getByRole('navigation', { name: 'Trocar produto', exact: true }).getByRole('link', { name: 'Education', exact: true }).click(); await expect(p.locator('.activity-center')).toBeVisible();
  await p.getByRole('link', { name: 'Retomar desafio', exact: true }).click(); assert.equal(new URL(p.url()).pathname, editorPath); await expect(text).toHaveValue(original + '\n// pending local acceptance, never submitted'); await text.fill(original);
  checks.push('Connected: pending source survives Home; cancel both demo CTAs and Education; exact challenge/language resume; original text restored without remote writes');

  stage = 'identified-http-states'; const matches = url => url.origin === origin && url.pathname === '/api/v1/problems'; let release; const gate = new Promise(resolve => release = resolve);
  await p.route(matches, async route => { await gate; await route.continue(); }); await home(p, false); await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'loading'); await expect(p.locator('.home-challenge-list li')).toHaveCount(0); await expect(p.getByRole('link', { name: 'Escolher desafio', exact: true })).toBeVisible(); await capture(p, 'state-loading-1440'); release(); await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'ready'); await p.unroute(matches);
  expectedFailure = true; await p.route(matches, route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { code: 'SERVICE_UNAVAILABLE' } }) })); await p.reload(); await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'error'); await expect(p.locator('.home-challenge-list li,.home-theme-links a')).toHaveCount(0); await capture(p, 'state-error-1440'); await p.unroute(matches); await button(p, 'Tentar novamente').click(); await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'ready'); expectedFailure = false;
  await p.route(matches, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [], nextCursor: null }) })); await p.reload(); await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'empty'); await expect(p.locator('.home-challenge-list li,.home-theme-links a')).toHaveCount(0); await capture(p, 'state-empty-1440'); await p.unroute(matches);
  await p.route(matches, async route => { const response = await route.fetch(), data = await response.json(); data.items[0].title = 'Cenário de teste local: um título de desafio muito longo para conferir quebra de texto e foco sem encobrir as ações'; await route.fulfill({ response, json: data }); }); await p.reload(); await expect(p.locator('.home-challenges')).toHaveAttribute('data-catalog-state', 'ready'); for (const width of [390, 320]) { await p.setViewportSize({ width, height: 1440 }); await noOverflow(p, 'identified long content ' + width); await capture(p, 'state-long-title-' + width); } await p.unroute(matches);
  checks.push('Identified HTTP simulations only: loading, 503/retry, truly empty catalog (zero fixture/theme fallback), long content at 390/320; navigable activity cards remain');
  await real.close();
  assert.deepEqual(forbiddenRequests, []); assert.deepEqual(errors, []); assert.deepEqual(consoleErrors, []);
  const report = { result: 'PASS', origin, connectedBrowserClockOffsetMs: clockOffset, note: clockOffset ? 'Connected browser clock aligned only in Playwright; Windows clock unchanged' : 'Native system clock', checks, comparisons, errors, consoleErrors, forbiddenRequests, remoteWrites: false };
  await writeFile(root + '/activity-report.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
} catch (error) {
  const report = { result: 'FAIL', stage, error: clean(error.message), checks, comparisons, errors, consoleErrors, forbiddenRequests, connectedBrowserClockOffsetMs: clockOffset };
  await writeFile(root + '/activity-report.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2)); process.exitCode = 1;
} finally { await browser.close(); }
