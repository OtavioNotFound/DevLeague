import { chromium, expect } from '@playwright/test';
process.loadEnvFile('.env');
const root = 'output/playwright/education-real';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: 'reduce'
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const button = (name) => page.getByRole('button', { name, exact: true });
try {
  if (!process.env.TEST_FRONTEND_ORIGIN)
    await page.goto(process.env.TEST_HOSTED_SHARE_URL);
  await page.goto(
    (process.env.TEST_FRONTEND_ORIGIN ||
      new URL(process.env.TEST_HOSTED_SHARE_URL).origin) + '/education'
  );
  await page
    .getByLabel('E-mail', { exact: true })
    .fill(process.env.TEST_TEACHER_EMAIL);
  await page
    .getByLabel('Senha', { exact: true })
    .fill(process.env.TEST_TEACHER_PASSWORD);
  await button('Entrar').click();
  await page
    .getByRole('button', { name: 'E2E Education — jornada real', exact: true })
    .click();
  await page.getByRole('link', { name: 'Atividades', exact: true }).click();
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: root + '/teacher-real-' + width + '.png',
      fullPage: true
    });
  }
  await button('Criar atividade').click();
  await page
    .getByLabel('Tipo de atividade', { exact: true })
    .selectOption('software_project');
  await page
    .getByLabel('Título da atividade', { exact: true })
    .fill('Rascunho de acessibilidade não publicado');
  await button('Continuar').click();
  await button('Adicionar marco').click();
  await page
    .getByLabel('Nome do marco 1', { exact: true })
    .fill('Protótipo acessível');
  await expect(
    page.getByLabel('Descrição do marco 1', { exact: true })
  ).toHaveAttribute('maxlength', '2000');
  await page
    .getByLabel('Prazo do marco 1', { exact: true })
    .fill('2026-12-17T12:00');
  await page.screenshot({
    path: root + '/teacher-author-mobile.png',
    fullPage: true
  });
  const dialog = page.getByRole('dialog');
  expect(
    await dialog.evaluate((el) => getComputedStyle(el).animationName)
  ).toBe('none');
  expect(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
  ).toBe(true);
  page.once('dialog', (confirmation) => confirmation.dismiss());
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  page.once('dialog', (confirmation) => confirmation.accept());
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(button('Criar atividade')).toBeFocused();
  expect(
    await button('Criar atividade').evaluate(
      (el) => getComputedStyle(el).outlineStyle
    )
  ).not.toBe('none');
  expect(errors).toEqual([]);
  console.log(
    'PASS teacher 1440/768/320, milestone fields, reduced motion, Escape and focus',
    process.env.TEST_FRONTEND_ORIGIN
      ? 'local frontend + hosted API'
      : 'hosted frontend + API'
  );
} catch (error) {
  await page.screenshot({
    path: root + '/teacher-a11y-failure.png',
    fullPage: true
  });
  console.error(
    'Teacher accessibility failed',
    String(error.message).split('\n').slice(0, 3).join('\n')
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
