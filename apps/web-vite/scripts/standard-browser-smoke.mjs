import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const origin = process.env.STANDARD_PREVIEW_ORIGIN || 'http://localhost:5173';
const directory = 'output/playwright/standard';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 }
});
const page = await context.newPage();
page.setDefaultTimeout(10000);
const errors = [],
  checks = [],
  requests = [];
page.on('pageerror', (error) => errors.push(error.stack || error.message));
page.on('request', (request) => {
  if (request.url().includes('/api/')) requests.push(request.url());
});
const button = (name) => page.getByRole('button', { name, exact: true });
const code =
  'function custoTotal(quantidade, preco) {\n  return quantidade * preco;\n}\n// rascunho sintético';
const solution = () =>
  page.getByRole('textbox', { name: 'Código da solução', exact: true });
const check = (name) => checks.push(name);
try {
  await page.goto(origin + '/');
  await page.getByRole('link', { name: 'Standard', exact: true }).click();
  await button('Demonstração local').click();
  await expect(
    page.getByRole('heading', { name: /Um problema/ })
  ).toBeVisible();
  await expect(
    page.getByText('Ainda não há rascunhos.', { exact: false })
  ).toBeVisible();
  await page.screenshot({
    path: directory + '/dashboard-new-1440.png',
    fullPage: true
  });
  await page
    .getByRole('link', { name: 'Ver os 6 desafios', exact: true })
    .click();
  await page.getByLabel('Buscar por título ou tema').fill('laços');
  await page.getByLabel('Dificuldade', { exact: true }).selectOption('Médio');
  await page.getByLabel('Tema', { exact: true }).selectOption('Arrays');
  await expect(page.getByRole('status')).toHaveText('1 de 6 desafios');
  await page.getByLabel('Buscar por título ou tema').fill('não existe');
  await expect(
    page.getByRole('heading', { name: 'Nenhum desafio nesta seleção.' })
  ).toBeVisible();
  await button('Limpar filtros').click();
  await expect(page.getByRole('status')).toHaveText('6 de 6 desafios');
  check('search, combined filters, empty state and reset');
  await page
    .getByRole('link', { name: /A conta da expedição Transforme/ })
    .click();
  await expect(page.getByRole('main')).toBeFocused();
  await solution().fill(code);
  await button('Salvar rascunho').click();
  await expect(page.getByRole('status')).toContainText(
    'Rascunho salvo neste navegador'
  );
  await page
    .getByRole('link', { name: 'Voltar ao catálogo', exact: true })
    .click();
  await expect(page.getByText('Rascunho local', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Navegação principal', exact: true }).getByRole('link', { name: 'Standard', exact: true }).click();
  await page.screenshot({
    path: directory + '/dashboard-resume-1440.png',
    fullPage: true
  });
  await page
    .getByRole('link', { name: 'Retomar rascunho', exact: true })
    .click();
  await expect(solution()).toHaveValue(code);
  await page.reload();
  await expect(solution()).toHaveValue(code);
  await button('Usar Monaco').click();
  await expect(page.locator('.monaco-editor')).toBeVisible();
  // Interact with the actual Monaco input, rather than replacing its model in JS.
  await page.locator('.monaco-editor').click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type('\n// Monaco preservado');
  await page.keyboard.press('Tab');
  await expect(button('Salvar rascunho')).toBeFocused();
  await page.screenshot({
    path: directory + '/workspace-monaco-1440.png',
    fullPage: true
  });
  await button('Usar editor de texto').click();
  await expect(solution()).toHaveValue(/Monaco preservado/);
  await button('Salvar rascunho').click();
  check(
    'dashboard → catalog → edit → save → leave → resume → refresh; real Monaco preserves edits'
  );
  await page
    .getByRole('link', { name: 'Voltar ao catálogo', exact: true })
    .click();
  await page.goBack();
  await expect(solution()).toHaveValue(/Monaco preservado/);
  await page.goForward();
  await expect(
    page.getByRole('heading', { name: 'Escolha sua próxima ideia.' })
  ).toBeVisible();
  await page.goto(origin + '/practice/conta-da-expedicao?mode=preview');
  check('direct route and browser back/forward');
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      '/dashboard',
      '/practice',
      '/practice/conta-da-expedicao'
    ]) {
      await page.goto(origin + route + '?mode=preview');
      if (width < 1024 && route.includes('/practice/')) {
        await button('Editor').click();
        await expect(solution()).toHaveValue(/Monaco preservado/);
        await button('Enunciado').click();
        await expect(
          page.getByRole('heading', { name: 'O problema' })
        ).toBeVisible();
        await button('Editor').click();
        await expect(solution()).toHaveValue(/Monaco preservado/);
        if (width === 320) {
          await button('Usar Monaco').click();
          await expect(page.locator('.monaco-editor')).toBeVisible();
          await button('Enunciado').click();
          await button('Editor').click();
          await expect(page.locator('.monaco-editor')).toBeVisible();
          await button('Usar editor de texto').click();
          await expect(solution()).toHaveValue(/Monaco preservado/);
        }
      }
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: `${directory}/${route === '/dashboard' ? 'dashboard' : route === '/practice' ? 'catalog' : 'workspace'}-${width}.png`,
        fullPage: true
      });
    }
  }
  check(
    'dashboard, catalog, workspace: 320/768/1440, no horizontal overflow, mobile panel changes preserve code'
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(origin + '/practice/conta-da-expedicao?mode=preview');
  await solution().focus();
  await page.keyboard.press('Tab');
  await expect(button('Salvar rascunho')).toBeFocused();
  expect(
    await button('Salvar rascunho').evaluate(
      (el) => getComputedStyle(el).outlineStyle
    )
  ).not.toBe('none');
  expect(
    await button('Salvar rascunho').evaluate((el) =>
      parseFloat(getComputedStyle(el).transitionDuration)
    )
  ).toBeLessThanOrEqual(0.001);
  page.once('dialog', (dialog) => dialog.dismiss());
  await button('Restaurar código inicial').click();
  await expect(solution()).toHaveValue(/Monaco preservado/);
  page.once('dialog', (dialog) => dialog.accept());
  await button('Restaurar código inicial').click();
  await expect(solution()).not.toHaveValue(/Monaco preservado/);
  await page.reload();
  await expect(solution()).not.toHaveValue(/Monaco preservado/);
  check(
    'keyboard exit, visible focus, reduced motion, reset cancel/confirm and refresh'
  );
  await solution().fill('unsaved in session');
  await page
    .getByRole('link', { name: 'Voltar ao catálogo', exact: true })
    .click();
  await page
    .getByRole('link', { name: /A conta da expedição Transforme/ })
    .click();
  await expect(solution()).toHaveValue('unsaved in session');
  await button('Salvar rascunho').click();
  check('unsaved edits preserved during internal navigation');
  await page.goto(origin + '/dashboard?mode=preview');
  page.once('dialog', (dialog) => dialog.accept());
  await button('Apagar todos os rascunhos').click();
  await expect(
    page.getByText('Ainda não há rascunhos.', { exact: false })
  ).toBeVisible();
  check('explicit reset of all demonstration drafts');
  await page.goto(origin + '/practice/inexistente?mode=preview');
  await expect(
    page.getByRole('heading', { name: 'Desafio não encontrado.' })
  ).toBeVisible();
  expect(requests).toEqual([]);
  check('unknown challenge recovery; zero Standard API calls or judging');
  const broken = await browser.newContext();
  await broken.addInitScript(() => {
    const key = 'devleague:standard:demo:v1:conta-da-expedicao:javascript';
    if (localStorage.getItem(key) === null)
      localStorage.setItem(key, '{broken');
  });
  const recovery = await broken.newPage();
  await recovery.goto(origin + '/practice/conta-da-expedicao?mode=preview');
  await expect(recovery.getByRole('alert')).toContainText(
    'Não foi possível acessar'
  );
  await recovery
    .getByRole('textbox', { name: 'Código da solução' })
    .fill('recovered draft');
  await recovery
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await expect(recovery.getByRole('alert')).toHaveCount(0);
  await recovery.reload();
  await expect(
    recovery.getByRole('textbox', { name: 'Código da solução' })
  ).toHaveValue('recovered draft');
  await broken.close();
  const blocked = await browser.newContext();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage unavailable');
      }
    });
  });
  const unavailable = await blocked.newPage();
  await unavailable.goto(origin + '/practice/conta-da-expedicao?mode=preview');
  await unavailable
    .getByRole('textbox', { name: 'Código da solução' })
    .fill('preservado sem storage');
  await unavailable
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await expect(unavailable.getByRole('alert')).toBeVisible();
  await expect(
    unavailable.getByRole('textbox', { name: 'Código da solução' })
  ).toHaveValue('preservado sem storage');
  await unavailable.getByRole('link', { name: 'Voltar ao catálogo' }).click();
  await unavailable
    .getByRole('link', { name: /A conta da expedição Transforme/ })
    .click();
  await expect(
    unavailable.getByRole('textbox', { name: 'Código da solução' })
  ).toHaveValue('preservado sem storage');
  await blocked.close();
  check(
    'browser corrupted storage recovery and unavailable storage session retention'
  );
  const fallbackContext = await browser.newContext();
  const fallback = await fallbackContext.newPage();
  await fallback.route(/editor(?:\.|__)api/, (route) => route.abort());
  await fallback.goto(origin + '/practice/conta-da-expedicao?mode=preview');
  await fallback
    .getByRole('textbox', { name: 'Código da solução' })
    .fill('fallback intact');
  await fallback
    .getByRole('button', { name: 'Usar Monaco', exact: true })
    .click();
  await expect(
    fallback
      .getByRole('status')
      .filter({ hasText: 'Editor avançado indisponível' })
  ).toBeVisible();
  await expect(
    fallback.getByRole('textbox', { name: 'Código da solução' })
  ).toHaveValue('fallback intact');
  await fallbackContext.close();
  check(
    'Monaco loading failure restores accessible textarea without losing text'
  );
  await expect(
    page.getByRole('button', { name: /Executar|Submeter|Aceito/ })
  ).toHaveCount(0);
  await page.getByRole('link', { name: 'Education', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Seu próximo passo.' })).toBeVisible();
  await button('Ambiente conectado').click();
  await expect(
    page.getByRole('heading', { name: 'Aprender, entregar, evoluir.' })
  ).toBeVisible();
  await button('Prévia em memória').click();
  await expect(
    page.getByRole('heading', { name: 'Seu próximo passo.' })
  ).toBeVisible();
  check('Education entry and explicit demonstration navigation preserved');
  expect(errors).toEqual([]);
  console.log(
    JSON.stringify(
      { status: 'PASS', checks, errors, standardApiRequests: requests.length },
      null,
      2
    )
  );
  await writeFile(
    directory + '/report.json',
    JSON.stringify(
      {
        status: 'PASS',
        origin,
        checks,
        errors,
        standardApiRequests: requests.length
      },
      null,
      2
    )
  );
} catch (error) {
  await page
    .screenshot({ path: directory + '/failure.png', fullPage: true })
    .catch(() => {});
  await writeFile(
    directory + '/report.json',
    JSON.stringify(
      { status: 'FAIL', checks, errors, failure: error.message },
      null,
      2
    )
  );
  throw error;
} finally {
  await browser.close();
}
