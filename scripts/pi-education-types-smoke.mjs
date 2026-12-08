import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { startFixture } from './pi-local-fixture.mjs';
const f = await startFixture();
let browser, vite;
let checks = 0;
const errors = [];
async function request(who, path, method = 'GET', body, status = 200) {
  const r = await fetch(f.origin + '/api/v1' + path, {
    method,
    headers: {
      Authorization: `Bearer ${await f.sign(who)}`,
      'Content-Type': 'application/json'
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  assert.equal(r.status, status, `${method} ${path}`);
  checks++;
  return r.status === 204 ? null : r.json();
}
try {
  const base = `/education/organizations/${f.organizationId}/classrooms`,
    c = await request(
      'teacher',
      base,
      'POST',
      { name: 'Exercícios e projetos' },
      201
    ),
    t = `${base}/${c.classroomId}`;
  await request(
    'teacher',
    `${t}/enrollments/${f.accounts.student.id}`,
    'PUT',
    {},
    204
  );
  const legacy = await request(
    'teacher',
    `${t}/assignments`,
    'POST',
    { title: 'Compatibilidade', instructions: 'Texto' },
    201
  );
  assert.equal(legacy.configuration.type, 'coding_exercise');
  await request(
    'student',
    `${t}/assignments`,
    'POST',
    { title: 'Negado', instructions: 'Texto' },
    404
  );
  const a = await request(
      'teacher',
      `${t}/assignments`,
      'POST',
      {
        title: 'Exercício configurado',
        instructions: 'Some dois valores',
        configuration: {
          type: 'coding_exercise',
          language: 'javascript',
          starterCode: 'return a + b;',
          examples: '1 + 2 = 3'
        }
      },
      201
    ),
    p = `${t}/assignments/${a.assignmentId}`;
  await request('student', p, 'GET', undefined, 404);
  await request('teacher', `${p}/publication`, 'PUT', { version: 1 });
  await request('student', `${p}/student-draft`, 'PUT', {
    version: 1,
    body: 'rascunho persistente',
    milestones: []
  });
  assert.equal(
    (await request('student', p)).draft.body,
    'rascunho persistente'
  );
  await request(
    'otherStudent',
    `${p}/student-draft`,
    'PUT',
    { version: 1, body: 'intruso', milestones: [] },
    404
  );
  await request(
    'student',
    `${p}/submissions`,
    'POST',
    { version: 1, body: 'return a+b;' },
    201
  );
  await request('teacher', `${p}/draft`, 'PUT', {
    version: 2,
    title: 'Nova versão',
    instructions: 'Novo texto'
  });
  assert.equal(
    (await request('teacher', t)).assignments.find(
      (x) => x.assignmentId === a.assignmentId
    ).configuration.language,
    'javascript'
  );
  const overdue = await request(
    'teacher',
    `${t}/assignments`,
    'POST',
    {
      title: 'Prazo encerrado',
      instructions: 'Não aceitar atraso',
      configuration: {
        type: 'coding_exercise',
        deadline: '2020-01-01T00:00:00.000Z'
      }
    },
    201
  );
  const overduePath = `${t}/assignments/${overdue.assignmentId}`;
  await request('teacher', `${overduePath}/publication`, 'PUT', { version: 1 });
  await request(
    'student',
    `${overduePath}/submissions`,
    'POST',
    { version: 1, body: 'late' },
    409
  );
  Object.assign(process.env, {
    VITE_AUTH_FIXTURE_MODE: 'true',
    VITE_SUPABASE_URL: f.issuer,
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture_only',
    PI_API_PROXY_TARGET: f.origin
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
  const teacher = await browser.newPage(),
    student = await browser.newPage();
  for (const page of [teacher, student]) {
    page.setDefaultTimeout(10000);
    page.on('pageerror', (e) => errors.push(e.message));
  }
  async function login(page, email) {
    await page.goto(origin + '/education');
    await page.getByLabel('E-mail', { exact: true }).fill(email);
    await page.getByLabel('Senha', { exact: true }).fill('test-adult-only');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Sair', exact: true })
    ).toBeVisible();
    if (email === 'student@example.test') {
      await page.getByLabel('Turma', { exact: false }).selectOption(c.classroomId);
    } else {
      await page.getByRole('button', { name: 'Exercícios e projetos', exact: true }).click();
    }
    await page.getByRole('link', { name: 'Atividades', exact: true }).click();
  }
  await login(teacher, 'teacher@example.test');
  await teacher
    .getByRole('button', { name: 'Criar atividade', exact: true })
    .click();
  await teacher
    .getByLabel('Tipo de atividade', { exact: true })
    .selectOption('software_project');
  await teacher
    .getByLabel('Título da atividade', { exact: true })
    .fill('Projeto completo no navegador');
  await teacher.getByRole('button', { name: 'Continuar', exact: true }).click();
  await teacher
    .getByLabel('Orientações', { exact: true })
    .fill('Construa uma aplicação acessível.');
  await teacher
    .getByLabel('Requisitos funcionais', { exact: true })
    .fill('Cadastro e listagem.');
  await teacher
    .getByLabel('Entregáveis obrigatórios', { exact: true })
    .fill('README e código.');
  await teacher
    .getByRole('button', { name: 'Adicionar marco', exact: true })
    .click();
  await teacher
    .getByLabel('Nome do marco 1', { exact: true })
    .fill('Protótipo');
  await teacher
    .getByLabel('Descrição do marco 1', { exact: true })
    .fill('Descrever decisões');
  await teacher.getByRole('button', { name: 'Continuar', exact: true }).click();
  for (const [index, [name, description]] of [
    ['Clareza', 'Explicar decisões'],
    ['Funcionalidade', 'Atender requisitos']
  ].entries()) {
    await teacher
      .getByRole('button', { name: 'Adicionar critério', exact: true })
      .click();
    await teacher
      .getByLabel(`Nome do critério ${index + 1}`, { exact: true })
      .fill(name);
    await teacher
      .getByLabel(`Pontos máximos ${index + 1}`, { exact: true })
      .fill('5');
    await teacher
      .getByLabel(`Descrição do critério ${index + 1}`, { exact: true })
      .fill(description);
  }
  await teacher
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await teacher
    .getByRole('button', { name: 'Publicar atividade', exact: true })
    .click();
  await login(student, 'student@example.test');
  await student
    .getByRole('button', { name: /Projeto completo no navegador/ })
    .click();
  await student
    .getByLabel('URL do repositório', { exact: true })
    .fill('https://github.com/example/academic-project');
  await student.getByLabel('Branch ou commit', { exact: true }).fill('main');
  await student
    .getByLabel('Notas de entrega', { exact: true })
    .fill('Entrega sintética');
  await student.getByLabel('Protótipo', { exact: true }).check();
  await student
    .getByLabel('Referência de entrega — Protótipo', { exact: true })
    .fill('README.md');
  await student
    .getByRole('button', { name: 'Salvar rascunho e progresso', exact: true })
    .click();
  await expect(student.getByRole('status')).toContainText(
    'Rascunho e progresso salvos.'
  );
  await student.reload();
  await student.getByLabel('Turma', { exact: false }).selectOption(c.classroomId);
  await student
    .getByRole('button', { name: /Projeto completo no navegador/ })
    .click();
  await expect(
    student.getByLabel('URL do repositório', { exact: true })
  ).toHaveValue('https://github.com/example/academic-project');
  await expect(student.getByLabel('Protótipo', { exact: true })).toBeChecked();
  const project = (await request('teacher', t)).assignments.find(
      (x) => x.title === 'Projeto completo no navegador'
    ),
    pp = `${t}/assignments/${project.assignmentId}`;
  await request(
    'student',
    `${pp}/submissions`,
    'POST',
    {
      version: 1,
      body: JSON.stringify({
        repositoryUrl: 'javascript:alert(1)',
        reference: 'main'
      })
    },
    400
  );
  await request('otherTeacher', `${pp}/submissions`, 'GET', undefined, 404);
  student.once('dialog', (dialog) => dialog.accept());
  await student
    .getByRole('button', { name: 'Enviar solução', exact: true })
    .click();
  await expect(
    student.getByRole('heading', { name: 'Solução entregue', exact: true })
  ).toBeVisible();
  await teacher
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await request(
    'teacher',
    `${pp}/submissions/${f.accounts.student.id}/feedback`,
    'PUT',
    { body: 'inválido', scores: [{ awardedPoints: 6 }, { awardedPoints: 5 }] },
    400
  );
  await teacher
    .getByRole('link', { name: 'Entregas e feedback', exact: true })
    .click();
  await teacher
    .getByLabel('Feedback manual', { exact: true })
    .fill('Projeto revisado.');
  await teacher.getByLabel('Pontos — Clareza', { exact: true }).fill('4.25');
  await teacher
    .getByLabel('Pontos — Funcionalidade', { exact: true })
    .fill('4.5');
  await teacher
    .getByRole('button', { name: 'Salvar feedback', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Rascunho de feedback salvo.'
  );
  assert.equal((await request('student', pp)).feedback, null);
  await teacher
    .getByRole('button', { name: 'Publicar feedback', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText('Feedback publicado');
  await student
    .getByRole('button', { name: 'Atualizar dados', exact: true })
    .click();
  await expect(
    student.getByText('Resultado: 8.75 / 10 pontos', { exact: true })
  ).toBeVisible();
  await student.reload();
  await student.getByLabel('Turma', { exact: false }).selectOption(c.classroomId);
  await student
    .getByRole('button', { name: /Projeto completo no navegador/ })
    .click();
  await expect(
    student.getByText('Resultado: 8.75 / 10 pontos', { exact: true })
  ).toBeVisible();
  const directory = new URL(
    '../output/playwright/education-types/',
    import.meta.url
  ).pathname;
  await mkdir(directory, { recursive: true });
  for (const width of [320, 768, 1440])
    for (const [name, page] of [
      ['teacher', teacher],
      ['student', student]
    ]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        ),
        `${name} ${width}`
      );
      await page.screenshot({
        path: `${directory}/${name}-${width}.png`,
        fullPage: true,
        animations: 'disabled'
      });
    }
  await teacher.getByRole('link', { name: 'Atividades', exact: true }).click();
  await teacher
    .getByRole('button', {
      name: 'Editar atividade / nova versão',
      exact: true
    })
    .click();
  const edit = teacher.locator('.assignment-detail .connected-form');
  await expect(
    edit.getByLabel('Título da atividade', { exact: true })
  ).toHaveValue('Projeto completo no navegador');
  await expect(edit.getByLabel('Nome do marco 1', { exact: true })).toHaveValue(
    'Protótipo'
  );
  await expect(
    edit.getByLabel('Descrição do marco 1', { exact: false })
  ).toHaveValue('Descrever decisões');
  await edit
    .getByLabel('Título da atividade', { exact: true })
    .fill('Projeto revisado v2');
  await edit
    .getByRole('button', { name: 'Salvar rascunho', exact: true })
    .click();
  await expect(teacher.getByRole('status')).toContainText(
    'Versão em rascunho salva.'
  );
  const previous = await request('student', pp);
  assert.equal(previous.assignment.version, 1);
  assert.equal(previous.feedback.assessment.totalPoints, 8.75);
  assert.deepEqual(errors, []);
  const report = {
    status: 'PASS',
    httpChecks: checks,
    browser: [
      'project authoring',
      'milestone reload',
      'repository delivery',
      'rubric boundaries',
      'private then published grade',
      'grade reload',
      'responsive teacher/student'
    ],
    pageErrors: errors.length,
    identity: 'local JWT issuer; no hosted Supabase'
  };
  await writeFile(`${directory}/report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally {
  await browser?.close();
  await vite?.close();
  await f.close();
}
