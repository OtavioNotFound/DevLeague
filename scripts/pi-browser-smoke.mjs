import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { startFixture } from './pi-local-fixture.mjs';
const fixture = await startFixture();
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
const vite = await createServer({
  root: new URL('../apps/web-vite', import.meta.url).pathname,
  server: { host: '127.0.0.1', port: 0 }
});
let browser;
const errors = [],
  screenshots = new URL('../output/playwright/', import.meta.url).pathname;
try {
  await vite.listen();
  const origin = `http://127.0.0.1:${vite.httpServer.address().port}`;
  browser = await chromium.launch({ headless: true });
  const teacherContext = await browser.newContext(),
    studentContext = await browser.newContext();
  const teacher = await teacherContext.newPage(),
    student = await studentContext.newPage();
  for (const page of [teacher, student])
    page.on('pageerror', (e) => errors.push(e.message));
  await mkdir(screenshots, { recursive: true });
  async function capture(page, name) {
    await page.screenshot({
      path: `${screenshots}/${name}.png`,
      fullPage: true,
      animations: 'disabled'
    });
  }
  async function login(page, email) {
    await page.goto(origin + '/education');
    await page.waitForLoadState('networkidle');
    await page.getByLabel('E-mail', { exact: true }).fill(email);
    await page.getByLabel('Senha', { exact: true }).fill('test-adult-only');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Sair', exact: true })
    ).toBeVisible();
    if (email === 'teacher@example.test')
      await page
        .getByText('Identificação para matrícula', { exact: true })
        .click();
    await expect(
      page.getByText('Seu ID para matrícula:', { exact: false })
    ).toBeVisible();
  }
  await login(teacher, 'teacher@example.test');
  await login(student, 'student@example.test');
  await teacher
    .getByLabel('Nome da turma', { exact: true })
    .fill('Turma do navegador');
  await teacher
    .getByRole('button', { name: 'Criar turma', exact: true })
    .click();
  await expect(
    teacher.getByRole('heading', { name: 'Turma do navegador', exact: true })
  ).toBeVisible();
  await teacher.getByText('Matricular aluno', { exact: true }).first().click();
  await teacher
    .getByLabel('ID do aluno', { exact: true })
    .fill(fixture.accounts.student.id);
  await teacher
    .getByRole('button', { name: 'Matricular aluno', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Matrícula registrada.'
  );
  await teacher
    .getByRole('button', { name: 'Criar atividade', exact: true })
    .click();
  await teacher
    .getByLabel('Título da atividade', { exact: true })
    .fill('Atividade persistente');
  await teacher.getByRole('button', { name: 'Continuar', exact: true }).click();
  await teacher
    .getByLabel('Orientações', { exact: true })
    .fill('Escreva a soma de dois valores.');
  await teacher.getByRole('button', { name: 'Continuar', exact: true }).click();
  await teacher
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await expect(
    teacher.getByRole('button', { name: 'Publicar atividade', exact: true })
  ).toBeVisible();
  await teacher
    .getByRole('button', { name: 'Publicar atividade', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Atividade publicada'
  );
  await student
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    student.getByRole('heading', { name: 'Atividade persistente', exact: true })
  ).toBeVisible();
  await student
    .getByRole('textbox', { name: 'Código da solução', exact: true })
    .fill('return a + b;');
  await student
    .getByRole('button', { name: 'Enviar solução', exact: true })
    .click();
  await expect(
    student.getByText('Entrega persistida · versão 1', { exact: true })
  ).toBeVisible();
  await student.reload();
  await expect(
    student.getByText('Entrega persistida · versão 1', { exact: true })
  ).toBeVisible();
  await teacher
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await teacher
    .getByLabel('Feedback manual', { exact: true })
    .fill('Boa solução. Explique os casos limite.');
  await teacher
    .getByRole('button', { name: 'Salvar feedback', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Rascunho de feedback salvo.'
  );
  await student
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    student.getByText('Boa solução. Explique os casos limite.', { exact: true })
  ).toHaveCount(0);
  await teacher
    .getByRole('button', { name: 'Publicar feedback', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText('Feedback publicado');
  await student
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    student.getByText('Boa solução. Explique os casos limite.', { exact: true })
  ).toBeVisible();
  await expect(student.getByText(/Feedback disponível/)).toBeVisible();
  await student.reload();
  await expect(
    student.getByText('Boa solução. Explique os casos limite.', { exact: true })
  ).toBeVisible();
  await capture(teacher, 'education-teacher-connected');
  await capture(student, 'education-student-feedback');
  // Exercise independent Talent domain/UI, including lazy Monaco and revocable consent.
  await student.getByRole('link', { name: 'Talent', exact: true }).click();
  await student
    .getByRole('button', { name: 'Prévia em memória', exact: true })
    .click();
  await expect(
    student.getByRole('heading', {
      name: 'Evidências, não rótulos.',
      exact: true
    })
  ).toBeVisible();
  await student
    .getByLabel('Nome da empresa fictícia', { exact: true })
    .fill('Empresa sintética');
  await student
    .getByRole('button', { name: 'Criar workspace', exact: true })
    .click();
  await student.getByText('Criar avaliação', { exact: true }).click();
  await student.getByLabel('Título', { exact: true }).fill('Avaliação manual');
  await student
    .getByLabel('Orientações', { exact: true })
    .fill('Explique uma solução.');
  await student
    .getByLabel('Critérios de revisão', { exact: true })
    .fill('Clareza e correção.');
  await student
    .getByRole('button', { name: 'Salvar avaliação', exact: true })
    .click();
  await student
    .getByRole('button', { name: 'Publicar avaliação', exact: true })
    .click();
  await student
    .getByRole('button', { name: 'Convidar candidato sintético', exact: true })
    .click();
  await student.getByRole('button', { name: 'Candidato', exact: true }).click();
  await student
    .getByRole('button', { name: 'Autorizar participação', exact: true })
    .click();
  await student
    .getByRole('textbox', { name: 'Código da solução', exact: true })
    .fill('return a + b;');
  await student
    .getByRole('button', { name: 'Usar Monaco', exact: true })
    .click();
  await expect(student.locator('.monaco-editor')).toBeVisible({
    timeout: 30000
  });
  await student
    .getByRole('button', { name: 'Usar editor de texto', exact: true })
    .click();
  await expect(
    student.getByRole('textbox', { name: 'Código da solução', exact: true })
  ).toHaveValue('return a + b;');
  await student
    .getByRole('button', { name: 'Enviar solução', exact: true })
    .click();
  await student.getByRole('button', { name: 'Empresa', exact: true }).click();
  await student
    .getByLabel('Feedback manual', { exact: true })
    .fill('Resultado manual sintético.');
  await student
    .getByRole('button', { name: 'Salvar feedback', exact: true })
    .click();
  await student.getByRole('button', { name: 'Candidato', exact: true }).click();
  await expect(
    student.getByText('Resultado manual sintético.', { exact: true })
  ).toHaveCount(0);
  await student.getByRole('button', { name: 'Empresa', exact: true }).click();
  await student
    .getByRole('button', { name: 'Publicar resultado', exact: true })
    .click();
  await student.getByRole('button', { name: 'Candidato', exact: true }).click();
  await expect(
    student.getByText('Resultado manual sintético.', { exact: true })
  ).toBeVisible();
  await student
    .getByRole('button', { name: 'Retirar consentimento', exact: true })
    .click();
  await expect(
    student.getByText('Resultado manual sintético.', { exact: true })
  ).toHaveCount(0);
  // Connected Talent uses the same real session identity, separate persistent resources.
  await teacher.getByRole('link', { name: 'Talent', exact: true }).click();
  await expect(
    teacher.getByRole('heading', {
      name: 'Avaliações com contexto.',
      exact: true
    })
  ).toBeVisible();
  await teacher.getByText('Criar empresa fictícia', { exact: true }).click();
  await teacher
    .getByLabel('Nome da empresa fictícia', { exact: true })
    .fill('Empresa persistente');
  await teacher
    .getByRole('button', { name: 'Criar workspace', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Workspace persistido.'
  );
  await teacher.getByText('Criar avaliação', { exact: true }).click();
  await teacher
    .getByLabel('Título', { exact: true })
    .fill('Avaliação persistente');
  await teacher
    .getByLabel('Orientações', { exact: true })
    .fill('Escreva uma solução.');
  await teacher
    .getByLabel('Critérios de revisão', { exact: true })
    .fill('Clareza e correção.');
  await teacher
    .getByRole('button', { name: 'Salvar avaliação', exact: true })
    .click();
  await teacher
    .getByRole('button', { name: 'Publicar avaliação', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Avaliação publicada.'
  );
  await teacher.getByText('Convidar candidato', { exact: true }).click();
  await teacher
    .getByLabel('ID do candidato', { exact: true })
    .fill(fixture.accounts.student.id);
  await teacher
    .getByRole('button', { name: 'Registrar convite', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText('Convite registrado');
  await student
    .getByRole('button', { name: 'Ambiente conectado', exact: true })
    .click();
  await student.getByRole('button', { name: 'Candidato', exact: true }).click();
  await expect(
    student.getByRole('heading', { name: 'Avaliação persistente', exact: true })
  ).toBeVisible();
  await student
    .getByRole('button', { name: 'Autorizar participação', exact: true })
    .click();
  await student
    .getByRole('textbox', { name: 'Código da solução', exact: true })
    .fill('return x + y;');
  await student
    .getByRole('button', { name: 'Enviar solução', exact: true })
    .click();
  await expect(
    student.getByRole('heading', { name: 'Solução entregue', exact: true })
  ).toBeVisible();
  await capture(student, 'talent-candidate-connected');
  await student.reload();
  await student.getByRole('button', { name: 'Candidato', exact: true }).click();
  await expect(
    student.getByText('return x + y;', { exact: true })
  ).toBeVisible();
  await teacher
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await teacher
    .getByLabel('Feedback manual', { exact: true })
    .fill('Feedback Talent persistente.');
  await teacher
    .getByRole('button', { name: 'Salvar feedback', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Rascunho de feedback salvo.'
  );
  await student
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    student.getByText('Feedback Talent persistente.', { exact: true })
  ).toHaveCount(0);
  await teacher
    .getByRole('button', { name: 'Publicar resultado', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Resultado publicado.'
  );
  await student
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    student.getByText('Feedback Talent persistente.', { exact: true })
  ).toBeVisible();
  await student
    .getByRole('button', { name: 'Retirar consentimento', exact: true })
    .click();
  await expect(
    student.getByText('Feedback Talent persistente.', { exact: true })
  ).toHaveCount(0);
  await teacher
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    teacher.getByLabel('Feedback manual', { exact: true })
  ).toHaveCount(0);
  await teacher
    .getByRole('link', { name: 'Desenvolvedores', exact: true })
    .click();
  await teacher.waitForLoadState('networkidle');
  const before = [];
  teacher.on('request', (request) => {
    if (!request.url().startsWith(origin) && !request.url().startsWith('data:'))
      before.push(request.url());
  });
  const optional = teacher.locator('textarea').first();
  if (await optional.count())
    await optional.fill('<strong data-preview>Texto literal</strong>');
  await teacher
    .getByRole('button', { name: 'Simular requisição', exact: true })
    .click();
  await expect(teacher.locator('[data-preview]')).toHaveCount(0);
  assert.equal(before.length, 0, 'Playground must not send visitor input');
  await teacher.goBack();
  await expect(
    teacher.getByRole('heading', {
      name: 'Avaliações com contexto.',
      exact: true
    })
  ).toBeVisible();
  await mkdir(screenshots, { recursive: true });
  for (const width of [320, 768, 1440]) {
    await teacher.setViewportSize({ width, height: 900 });
    await teacher
      .getByRole('link', { name: 'Desenvolvedores', exact: true })
      .click();
    await teacher.waitForLoadState('networkidle');
    assert.ok(
      await teacher.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      ),
      `overflow at ${width}`
    );
    await teacher.screenshot({
      path: `${screenshots}/developers-${width}.png`,
      fullPage: true
    });
  }
  await teacher.route('**/api/v1/education/workspace', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Serviço temporariamente indisponível.',
          requestId: 'visual-test'
        }
      })
    })
  );
  await teacher.goto(origin + '/education');
  await expect(teacher.locator('.connected-error')).toHaveText(/.+/);
  await capture(teacher, 'education-server-error');
  await teacher.unroute('**/api/v1/education/workspace');
  await teacher
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(teacher.locator('.connected-error')).toBeEmpty();
  await teacher.emulateMedia({ reducedMotion: 'reduce' });
  await teacher.keyboard.press('Tab');
  assert.equal(errors.length, 0, errors.join('\n'));
  const report = {
    status: 'PASS',
    verification:
      'Browser real + API real + PostgreSQL; issuer JWT local controlado, sem Supabase hospedado',
    viewports: [320, 768, 1440],
    pageErrors: errors.length,
    education: [
      'sessões separadas',
      'turma',
      'matrícula',
      'publicação',
      'entrega',
      'reload',
      'feedback privado e publicado',
      'progresso'
    ],
    talentPersistent: [
      'empresa',
      'avaliação',
      'convite',
      'consentimento',
      'entrega',
      'reload',
      'feedback privado/publicado',
      'revogação'
    ],
    talentPreview: [
      'workspace',
      'publicação',
      'convite sintético',
      'consentimento',
      'Monaco',
      'entrega',
      'feedback manual',
      'revogação'
    ],
    portal: [
      'navegação',
      'histórico',
      'marcação literal',
      'sem tráfego de execução'
    ]
  };
  await writeFile(
    `${screenshots}/report.json`,
    JSON.stringify(report, null, 2)
  );
  console.log(JSON.stringify(report));
} finally {
  await browser?.close();
  await vite.close();
  await fixture.close();
}
