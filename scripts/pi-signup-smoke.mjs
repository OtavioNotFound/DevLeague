import assert from 'node:assert/strict';
const { chromium, expect } = await import('@playwright/test');
const browser = await chromium.launch();
try {
  const page = await browser.newPage(),
    errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const requests = [];
  let fail = false;
  await page.route('**/auth/v1/signup*', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      status: fail ? 429 : 200,
      contentType: 'application/json',
      body: JSON.stringify(
        fail
          ? { code: 'over_email_send_rate_limit', msg: 'rate limit' }
          : {
              id: '00000000-0000-4000-8000-000000000099',
              aud: 'authenticated',
              role: 'authenticated',
              email: 'signup@example.test',
              identities: []
            }
      )
    });
  });
  await page.goto('http://127.0.0.1:5175/education');
  await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Crie sua conta DevLeague', exact: true })
  ).toBeVisible();
  await page.getByLabel('Nome de usuário', { exact: true }).fill('signup_test');
  await page.getByLabel('E-mail', { exact: true }).fill('signup@example.test');
  await page.getByLabel('Senha', { exact: true }).fill('adult-test-password');
  await page
    .getByLabel('Confirmar senha', { exact: true })
    .fill('different-password');
  await page
    .getByLabel('Declaro ter 18 anos ou mais.', { exact: true })
    .check();
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('confirme a mesma senha');
  assert.equal(requests.length, 0);
  await page
    .getByLabel('Confirmar senha', { exact: true })
    .fill('adult-test-password');
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Confira seu e-mail');
  assert.equal(requests.length, 1);
  assert.equal(requests[0].data.desired_username, 'signup_test');
  assert.equal(requests[0].data.role, undefined);
  fail = true;
  for (const [name, value] of [
    ['Nome de usuário', 'signup_test'],
    ['E-mail', 'signup@example.test'],
    ['Senha', 'adult-test-password'],
    ['Confirmar senha', 'adult-test-password']
  ])
    await page.getByLabel(name, { exact: true }).fill(value);
  await page
    .getByLabel('Declaro ter 18 anos ou mais.', { exact: true })
    .check();
  await page.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Não foi possível solicitar'
  );
  await expect(
    page.getByRole('button', { name: 'Cadastrar', exact: true })
  ).toBeEnabled();
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      )
    );
  }
  await page
    .getByRole('button', { name: 'Já tenho conta', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true })
  ).toBeVisible();
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({
      status: 'PASS',
      signup: 'mocked Supabase responses; no remote account created',
      cases: [
        'visible registration',
        'password mismatch prevents request',
        'confirmation email state',
        'no role grants',
        'provider failure and retry',
        '320/768/1440',
        'return to login'
      ],
      pageErrors: errors.length
    })
  );
} finally {
  await browser.close();
}
