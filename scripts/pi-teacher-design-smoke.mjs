// Local synthetic identities and disposable PostgreSQL only; never hosted Auth.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { startFixture } from './pi-local-fixture.mjs';
const fixture = await startFixture();
let browser, vite;
const errors = [],
  passed = [];
const directory = new URL(
  '../output/playwright/teacher-design/',
  import.meta.url
).pathname;
async function request(path, method = 'GET', body, expected = 200) {
  const response = await fetch(fixture.origin + '/api/v1' + path, {
    method,
    headers: {
      Authorization: `Bearer ${await fixture.sign('teacher')}`,
      'Content-Type': 'application/json'
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  assert.equal(response.status, expected);
  return response.json();
}
try {
  const base = `/education/organizations/${fixture.organizationId}/classrooms`;
  const classroom = await request(
    base,
    'POST',
    { name: 'Algoritmos e programação' },
    201
  );
  const path = `${base}/${classroom.classroomId}`;
  for (const [title, type] of [
    ['Funções e listas', 'coding_exercise'],
    ['Aplicação de biblioteca', 'software_project']
  ]) {
    await request(
      `${path}/assignments`,
      'POST',
      {
        title,
        instructions: 'Entregue uma solução e explique suas decisões.',
        configuration: {
          type,
          description: 'Atividade sintética para validação da interface.'
        }
      },
      201
    );
  }
  Object.assign(process.env, {
    VITE_AUTH_FIXTURE_MODE: 'true',
    VITE_SUPABASE_URL: fixture.issuer,
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture_only',
    PI_API_PROXY_TARGET: fixture.origin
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
  const origin = `http://127.0.0.1:${vite.httpServer.address().port}`;
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await mkdir(directory, { recursive: true });
  await page.goto(origin + '/education');
  await page.getByLabel('E-mail', { exact: true }).fill('teacher@example.test');
  await page.getByLabel('Senha', { exact: true }).fill('test-adult-only');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  const nav = page.getByRole('navigation', { name: 'Navegação do professor' });
  await expect(nav).toBeVisible();
  await expect(page.locator('.teacher-assignment-index li')).toHaveCount(2);
  await page
    .getByRole('searchbox', { name: 'Buscar atividades' })
    .fill('não existe');
  await expect(
    page.getByRole('heading', { name: 'Nenhuma atividade nesta seleção.' })
  ).toBeVisible();
  await page.getByRole('searchbox', { name: 'Buscar atividades' }).fill('');
  await page
    .getByLabel('Estado da atividade', { exact: true })
    .selectOption('published');
  await expect(page.locator('.teacher-assignment-index li')).toHaveCount(0);
  await page
    .getByLabel('Estado da atividade', { exact: true })
    .selectOption('all');
  passed.push('Search and publication filter, including no results');
  await nav
    .getByRole('link', { name: 'Biblioteca de exercícios', exact: true })
    .click();
  await expect(page.locator('.teacher-assignment-index li')).toHaveCount(1);
  assert.equal(
    new URL(page.url()).searchParams.get('educationView'),
    'library'
  );
  await page.goBack();
  await expect(page.locator('.teacher-assignment-index li')).toHaveCount(2);
  passed.push('Real navigation links, library scope and history');
  await page.getByRole('button', { name: 'Recolher navegação' }).click();
  await expect(
    nav.getByRole('link', { name: 'Biblioteca de exercícios' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Expandir navegação' }).click();
  passed.push('Collapsed sidebar keeps accessible link names');
  const opener = page.getByRole('button', {
    name: 'Criar atividade',
    exact: true
  });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Criar atividade' });
  await expect(dialog).toBeVisible();
  assert.ok(
    await page.evaluate(() => document.activeElement.closest('dialog') !== null)
  );
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    assert.ok(
      await page.evaluate(
        () => document.activeElement.closest('dialog') !== null
      )
    );
  }
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
  passed.push('Keyboard open, focus containment, Escape and focus restoration');
  await opener.click();
  await dialog
    .getByLabel('Título da atividade', { exact: true })
    .fill('Rascunho não salvo');
  page.once('dialog', (confirmation) => confirmation.dismiss());
  await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByLabel('Título da atividade', { exact: true })
  ).toHaveValue('Rascunho não salvo');
  page.once('dialog', (confirmation) => confirmation.accept());
  await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  passed.push('Discard confirmation protects unsaved authoring');
  await opener.click();
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    dialog.getByLabel('Título da atividade', { exact: true })
  ).toBeFocused();
  await dialog
    .getByLabel('Título da atividade', { exact: true })
    .fill('Composição de funções');
  await dialog
    .getByLabel('Descrição', { exact: true })
    .fill('Crie funções pequenas e explique os resultados.');
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await dialog
    .getByLabel('Orientações', { exact: true })
    .fill('Some os argumentos e retorne o resultado.');
  await dialog
    .getByLabel('Exemplos públicos de entrada e saída', { exact: true })
    .fill('somar(2, 3) → 5');
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    dialog.getByRole('button', { name: 'Salvar rascunho', exact: true })
  ).toBeVisible();
  assert.equal(
    (await request(path)).assignments.length,
    2,
    'Continuar must not create a draft'
  );
  await dialog.getByRole('button', { name: 'Voltar', exact: true }).click();
  await expect(dialog.getByLabel('Orientações', { exact: true })).toHaveValue(
    'Some os argumentos e retorne o resultado.'
  );
  await dialog.getByRole('button', { name: 'Continuar', exact: true }).click();
  await dialog
    .getByLabel(/Rubrica —/)
    .fill('Correção | 10 | Resultado e clareza');
  await page.screenshot({
    path: `${directory}/authoring-1440.png`,
    fullPage: true,
    animations: 'disabled'
  });
  passed.push(
    'Step validation, retained fields and no writes before explicit save'
  );
  await page.route('**/assignments', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({
            error: { code: 'SERVICE_UNAVAILABLE', message: 'Fixture failure' }
          })
        })
      : route.continue()
  );
  await dialog
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel(/Rubrica —/)).toHaveValue(
    'Correção | 10 | Resultado e clareza'
  );
  await page.unroute('**/assignments');
  await dialog
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('status')).toContainText(
    'Rascunho salvo na API.'
  );
  assert.equal((await request(path)).assignments.length, 3);
  passed.push(
    'HTTP failure retains authoring state; explicit retry creates exactly one draft'
  );
  await page.reload();
  await expect(page.locator('.teacher-assignment-index li')).toHaveCount(3);
  await page
    .getByRole('button', { name: /Composição de funções.*Versão 1/ })
    .click();
  await page
    .getByRole('button', { name: 'Publicar atividade', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('Atividade publicada');
  passed.push('Reload reads persisted draft and publication remains explicit');
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    if (width === 320)
      await page.getByRole('button', { name: 'Recolher navegação' }).click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      ),
      `overflow ${width}`
    );
    await page.screenshot({
      path: `${directory}/workspace-${width}.png`,
      fullPage: true,
      animations: 'disabled'
    });
  }
  passed.push('Desktop, tablet and 320px without horizontal page overflow');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await opener.click();
  assert.equal(
    await dialog.evaluate((el) => getComputedStyle(el).transitionDuration),
    '0s'
  );
  await page.screenshot({
    path: `${directory}/authoring-reduced-320.png`,
    animations: 'disabled'
  });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Expandir navegação' }).click();
  await nav
    .getByRole('link', { name: 'Progresso dos projetos', exact: true })
    .click();
  await expect(
    page.getByText(
      'Conclusão declarada pelo aluno; não verificada pelo professor.',
      { exact: true }
    )
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Nenhum progresso informado.' })
  ).toBeVisible();
  passed.push('Reduced motion and honest empty project progress');
  const brand = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      bg: getComputedStyle(document.body).backgroundColor,
      accent: getComputedStyle(document.documentElement)
        .getPropertyValue('--accent')
        .trim(),
      font: document.fonts.check('16px Switzer')
    };
  });
  assert.equal(brand.accent, '#b11226');
  assert.equal(brand.font, true);
  passed.push('Original accent and local Switzer loaded');
  const tokens = await page.evaluate(() =>
    Object.fromEntries(
      [
        '--canvas',
        '--surface',
        '--surface-2',
        '--text',
        '--muted',
        '--muted-2'
      ].map((name) => [
        name,
        getComputedStyle(document.documentElement).getPropertyValue(name).trim()
      ])
    )
  );
  assert.equal(tokens['--canvas'], '#0a0a0a');
  const luminance = (hex) => {
    const rgb = hex
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  for (const foreground of ['--text', '--muted', '--muted-2'])
    for (const background of ['--canvas', '--surface', '--surface-2']) {
      const a = luminance(tokens[foreground]),
        b = luminance(tokens[background]);
      assert.ok(
        (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
        foreground + background
      );
    }
  passed.push('Nine original text/surface token pairs meet 4.5:1 contrast');
  assert.deepEqual(errors, []);
  const report = {
    at: new Date().toISOString(),
    passed,
    failed: [],
    skipped: [],
    pageErrors: errors,
    auth: 'local synthetic issuer; hosted Supabase not exercised',
    database: 'disposable loopback PostgreSQL',
    screenshots: directory
  };
  await writeFile(`${directory}/report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  if (browser) {
    for (const page of browser.contexts().flatMap((c) => c.pages()))
      await page
        .screenshot({ path: `${directory}/failure.png`, fullPage: true })
        .catch(() => {});
  }
  throw error;
} finally {
  await browser?.close();
  await vite?.close();
  await fixture.close();
}
