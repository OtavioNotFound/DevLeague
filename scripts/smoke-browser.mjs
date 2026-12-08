import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

// Only local public demonstration data; never creates accounts or calls a judge.
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://localhost:3000/schools');
  await page.getByRole('button', { name: 'Criar turma', exact: true }).click();
  await page.getByLabel('Nome da turma').fill('Smoke local');
  await page.getByRole('button', { name: 'Criar turma de exemplo' }).click();
  await page
    .getByRole('heading', { name: 'Smoke local', exact: true })
    .waitFor();
  await page.getByPlaceholder('Buscar turma').fill('Sem resultado smoke');
  assert.match(await page.locator('body').innerText(), /Nenhuma turma/i);
  await page.getByPlaceholder('Buscar turma').fill('');
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      `Horizontal overflow at ${width}px`
    );
  }
  await page.reload();
  assert.equal(
    await page
      .getByRole('heading', { name: 'Smoke local', exact: true })
      .count(),
    0
  );
  assert.deepEqual(errors, []);
  console.log(
    `PASS Chromium ${browser.version()}: create class, search empty, responsive widths, reload resets demo; no page errors`
  );
} finally {
  await browser.close();
}
