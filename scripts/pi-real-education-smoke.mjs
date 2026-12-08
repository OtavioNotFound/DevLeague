import { chromium, expect } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
process.loadEnvFile('.env');
const root = 'output/playwright/education-real';
await mkdir(root, { recursive: true });
const persistenceRequire = createRequire(
  new URL('../packages/persistence/package.json', import.meta.url)
);
const postgres = persistenceRequire('postgres');
const sql = postgres(process.env.DATABASE_URL, {
  ssl: {
    ca: await readFile('apps/api/supabase-ca.crt', 'utf8'),
    rejectUnauthorized: true
  },
  max: 1
});
const browser = await chromium.launch({ channel: 'chrome' });
let step = 'start';
const errors = [],
  consoleErrors = [];
const origin = new URL(process.env.TEST_HOSTED_SHARE_URL).origin;
const teacher = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  }),
  student = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
for (const page of [teacher, student]) {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (message) => {
    if (message.type() === 'error')
      consoleErrors.push({
        text: message.text().replace(/https?:[^ ]+/g, '[url]'),
        path: message.location().url
          ? new URL(message.location().url).pathname
          : ''
      });
  });
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
async function open(page) {
  await page.goto(process.env.TEST_HOSTED_SHARE_URL);
  await page.goto(origin + '/education');
}
async function login(page, role) {
  step = 'login-' + role;
  await open(page);
  await page
    .getByLabel('E-mail', { exact: true })
    .fill(process.env['TEST_' + role + '_EMAIL']);
  await page
    .getByLabel('Senha', { exact: true })
    .fill(process.env['TEST_' + role + '_PASSWORD']);
  await button(page, 'Entrar').click();
  await expect(
    page
      .getByRole('heading', {
        name: /Complete seu perfil|Concluir acesso|Nenhum vínculo/
      })
      .or(button(page, 'Sair'))
      .first()
  ).toBeVisible({ timeout: 90000 });
  if (await button(page, 'Salvar meu perfil').count()) {
    await page
      .getByLabel('Nome de usuário', { exact: true })
      .fill('dl_e2e_' + role.toLowerCase());
    await button(page, 'Salvar meu perfil').click();
    await expect(button(page, 'Aceitar e continuar')).toBeVisible({
      timeout: 30000
    });
  }
  if (!(await api(page, '/me')).data?.eligibility?.eligible) {
    await expect(button(page, 'Aceitar e continuar')).toBeVisible({
      timeout: 30000
    });
    await page
      .getByLabel('Declaro ter 18 anos ou mais.', { exact: true })
      .check();
    await page
      .getByLabel('Li e aceito os Termos da alpha.', { exact: true })
      .check();
    await page
      .getByLabel('Li e aceito o Aviso de privacidade.', { exact: true })
      .check();
    await button(page, 'Aceitar e continuar').click();
  }
  await expect
    .poll(
      async () => Boolean((await api(page, '/me')).data?.eligibility?.eligible),
      { timeout: 30000 }
    )
    .toBe(true);
  await expect(button(page, 'Sair')).toBeVisible({ timeout: 30000 });
}
async function reloadWorkspace(page) {
  await page.reload();
  const navigation = page.getByRole('navigation', {
    name: 'Navegação de Education',
    exact: true
  });
  const problem = page
    .getByRole('alert')
    .filter({ hasText: /resposta inesperada|Unexpected token/ });
  await expect(navigation.or(problem).first()).toBeVisible({ timeout: 30000 });
  if (await problem.isVisible()) {
    await page.screenshot({
      path: root + '/profile-response-recovery.png',
      fullPage: true
    });
    if (await button(page, 'Atualizar perfil').count())
      await button(page, 'Atualizar perfil').click();
    else await button(page, 'Atualizar dados').click();
  }
  await expect(navigation).toBeVisible({ timeout: 30000 });
}
async function api(page, path, method = 'GET', body) {
  return page.evaluate(
    async ({ path, method, body }) => {
      const key = Object.keys(sessionStorage).find((k) =>
        k.endsWith('-auth-token')
      );
      const session = JSON.parse(sessionStorage.getItem(key));
      const r = await fetch('/api/v1' + path, {
        method,
        headers: {
          Authorization: 'Bearer ' + session.access_token,
          'Content-Type': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined
      });
      return {
        status: r.status,
        data: r.status === 204 ? null : await r.json()
      };
    },
    { path, method, body }
  );
}
try {
  await login(teacher, 'TEACHER');
  await login(student, 'STUDENT');
  step = 'provision-operator-memberships';
  const identities = await sql.unsafe(
    'select u.id,a.email from devleague.app_user u join auth.users a on a.id::text=u.auth_subject where a.email in ($1,$2)',
    [process.env.TEST_TEACHER_EMAIL, process.env.TEST_STUDENT_EMAIL]
  );
  expect(identities).toHaveLength(2);
  const teacherId = identities.find(
      (u) => u.email === process.env.TEST_TEACHER_EMAIL
    ).id,
    studentId = identities.find(
      (u) => u.email === process.env.TEST_STUDENT_EMAIL
    ).id;
  let org;
  await sql.begin(async (db) => {
    const found = await db.unsafe(
      'select id from devleague.education_organization where name=$1',
      ['DevLeague E2E — adultos sintéticos']
    );
    org = found[0]?.id || crypto.randomUUID();
    if (!found.length)
      await db.unsafe(
        'insert into devleague.education_organization(id,name)values($1,$2)',
        [org, 'DevLeague E2E — adultos sintéticos']
      );
    for (const [id, role] of [
      [teacherId, 'TEACHER'],
      [studentId, 'STUDENT']
    ])
      await db.unsafe(
        'insert into devleague.education_membership(organization_id,user_id,role)values($1,$2,$3)on conflict do nothing',
        [org, id, role]
      );
  });
  await reloadWorkspace(teacher);
  await reloadWorkspace(student);
  await writeFile(
    root + '/state.json',
    JSON.stringify({ origin, org, teacherId, studentId }, null, 2)
  );
  await teacher.screenshot({
    path: root + '/teacher-onboarded.png',
    fullPage: true
  });
  await student.screenshot({
    path: root + '/student-onboarded.png',
    fullPage: true
  });
  console.log('PASS real hosted onboarding and operator memberships');
  step = 'classroom-create';
  await expect(
    teacher.getByLabel('Nome da turma', { exact: true })
  ).toBeVisible();
  let workspace = (await api(teacher, '/education/workspace')).data;
  let classroom = workspace.memberships
    .find((m) => m.organizationId === org)
    .classrooms.find((c) => c.name === 'E2E Education — jornada real');
  if (!classroom) {
    await teacher
      .getByLabel('Nome da turma', { exact: true })
      .fill('E2E Education — jornada real');
    await button(teacher, 'Criar turma').click();
    await expect
      .poll(async () => {
        workspace = (await api(teacher, '/education/workspace')).data;
        classroom = workspace.memberships
          .find((m) => m.organizationId === org)
          .classrooms.find((c) => c.name === 'E2E Education — jornada real');
        return Boolean(classroom);
      })
      .toBe(true);
  }
  const cls = classroom.classroomId;
  const base = '/education/organizations/' + org + '/classrooms/' + cls;
  await reloadWorkspace(teacher);
  await teacher
    .getByRole('button', { name: classroom.name, exact: true })
    .click();
  await teacher.getByRole('link', { name: 'Atividades', exact: true }).click();
  step = 'student-enrollment';
  await teacher
    .locator('summary')
    .filter({ hasText: 'Matricular aluno' })
    .click();
  await teacher.getByLabel('ID do aluno', { exact: true }).fill(studentId);
  await button(teacher, 'Matricular aluno').click();
  await expect(teacher.getByRole('status')).toContainText(
    'Matrícula registrada.'
  );
  const marker = Date.now();
  async function createAssignment(project) {
    step = project ? 'create-project' : 'create-exercise';
    const title = (project ? 'Projeto' : 'Exercício') + ' E2E ' + marker;
    await button(teacher, 'Criar atividade').click();
    await teacher
      .getByLabel('Tipo de atividade', { exact: true })
      .selectOption(project ? 'software_project' : 'coding_exercise');
    await teacher
      .getByLabel('Título da atividade', { exact: true })
      .fill(title);
    await button(teacher, 'Continuar').click();
    await teacher
      .getByLabel('Orientações', { exact: true })
      .fill('Explique sua implementação e registre as decisões.');
    if (project) {
      await teacher
        .getByLabel('Requisitos funcionais', { exact: true })
        .fill('Criar e consultar um catálogo de livros.');
      await teacher
        .getByLabel('Entregáveis obrigatórios', { exact: true })
        .fill('Repositório público e README.');
      await button(teacher, 'Adicionar marco').click();
      await teacher
        .getByLabel('Nome do marco 1', { exact: true })
        .fill('Protótipo');
      await teacher
        .getByLabel('Descrição do marco 1', { exact: true })
        .fill('Fluxo navegável');
    } else {
      await teacher
        .getByLabel('Código inicial', { exact: true })
        .fill('// Solução inicial');
      await teacher
        .getByLabel('Exemplos públicos de entrada e saída', { exact: true })
        .fill('[1,2] → 3');
    }
    await button(teacher, 'Continuar').click();
    await button(teacher, 'Adicionar critério').click();
    await teacher
      .getByLabel('Nome do critério 1', { exact: true })
      .fill('Clareza');
    await teacher.getByLabel('Pontos máximos 1', { exact: true }).fill('10');
    await teacher
      .getByLabel('Descrição do critério 1', { exact: true })
      .fill('Explicação e organização');
    await button(teacher, 'Salvar rascunho').click();
    await expect(button(teacher, 'Publicar atividade')).toBeVisible({
      timeout: 30000
    });
    await button(teacher, 'Publicar atividade').click();
    await expect(teacher.getByRole('status')).toContainText(
      'Atividade publicada'
    );
    const data = (await api(teacher, base)).data;
    const assignment = data.assignments.find((a) => a.title === title);
    expect(assignment.publishedAt).toBeTruthy();
    return assignment;
  }
  const exercise = await createAssignment(false),
    project = await createAssignment(true);
  await reloadWorkspace(student);
  await student.getByRole('link', { name: 'Atividades', exact: true }).click();
  async function studentSelect(a) {
    await student.getByRole('button', { name: new RegExp(a.title) }).click();
    await expect(
      student.getByRole('heading', { name: a.title, exact: true })
    ).toBeVisible();
  }
  step = 'exercise-draft-submit';
  await studentSelect(exercise);
  await student
    .getByLabel('Código da solução', { exact: true })
    .fill('function soma(a,b) { return a+b; }');
  await button(student, 'Usar Monaco').click();
  await expect(student.locator('.monaco-editor')).toBeVisible({
    timeout: 30000
  });
  await button(student, 'Usar editor de texto').click();
  await button(student, 'Salvar rascunho e progresso').click();
  await expect(student.getByRole('status')).toContainText(
    'Rascunho e progresso salvos.'
  );
  await reloadWorkspace(student);
  await student
    .getByRole('button', { name: new RegExp(exercise.title) })
    .click();
  await expect(
    student.getByLabel('Código da solução', { exact: true })
  ).toHaveValue('function soma(a,b) { return a+b; }');
  await button(student, 'Enviar solução').click();
  await expect(
    student.getByText('Entrega persistida · versão 1')
  ).toBeVisible();
  step = 'project-progress-submit';
  await studentSelect(project);
  await student.getByLabel('Protótipo', { exact: true }).check();
  await student
    .getByLabel('Referência de entrega — Protótipo', { exact: true })
    .fill('README do projeto');
  await student
    .getByLabel('URL do repositório', { exact: true })
    .fill('https://github.com/OtavioNotFound/DevLeague');
  await student
    .getByLabel('Branch ou commit', { exact: true })
    .fill('hosting/render-pilot');
  await student
    .getByLabel('Notas de entrega', { exact: true })
    .fill('Referência sintética para revisão humana.');
  await button(student, 'Salvar rascunho e progresso').click();
  await expect(student.getByRole('status')).toContainText(
    'Rascunho e progresso salvos.'
  );
  await reloadWorkspace(student);
  await studentSelect(project);
  await expect(student.getByLabel('Protótipo', { exact: true })).toBeChecked();
  await expect(
    student.getByLabel('URL do repositório', { exact: true })
  ).toHaveValue('https://github.com/OtavioNotFound/DevLeague');
  await button(student, 'Enviar solução').click();
  await expect(
    student.getByText('Entrega persistida · versão 1')
  ).toBeVisible();
  step = 'review-and-grading';
  await reloadWorkspace(teacher);
  await teacher
    .getByRole('button', { name: classroom.name, exact: true })
    .click();
  await teacher.getByRole('link', { name: 'Atividades', exact: true }).click();
  for (const assignment of [exercise, project]) {
    await teacher
      .getByRole('button', { name: new RegExp(assignment.title) })
      .click();
    await teacher.getByLabel('Pontos — Clareza', { exact: true }).fill('8.5');
    await teacher
      .getByLabel('Comentário — Clareza', { exact: true })
      .fill('Organização adequada.');
    await teacher
      .getByLabel('Feedback manual', { exact: true })
      .fill('Feedback E2E publicado ' + marker);
    await button(teacher, 'Salvar feedback').click();
    await expect(teacher.getByRole('status')).toContainText(
      'Rascunho de feedback salvo.'
    );
    const hidden = (
      await api(student, base + '/assignments/' + assignment.assignmentId)
    ).data;
    expect(hidden.feedback).toBeNull();
    await button(teacher, 'Publicar feedback').click();
    await expect(teacher.getByRole('status')).toContainText(
      'Feedback publicado para o aluno.'
    );
  }
  step = 'student-feedback-persistence';
  await reloadWorkspace(student);
  await studentSelect(exercise);
  await expect(
    student.getByText('Feedback E2E publicado ' + marker, { exact: true })
  ).toBeVisible();
  await expect(
    student.getByRole('heading', { name: /Resultado: 8.5 \/ 10/ })
  ).toBeVisible();
  await teacher.screenshot({
    path: root + '/teacher-review.png',
    fullPage: true
  });
  await student.screenshot({
    path: root + '/student-grade.png',
    fullPage: true
  });
  await writeFile(
    root + '/state.json',
    JSON.stringify(
      { origin, org, teacherId, studentId, cls, exercise, project, marker },
      null,
      2
    )
  );
  console.log(
    'PASS real hosted classroom, exercise, project, submission and feedback'
  );
  step = 'reauthentication-persistence';
  await button(student, 'Sair').click();
  await expect(student.getByLabel('E-mail', { exact: true })).toBeVisible();
  await login(student, 'STUDENT');
  await student.getByRole('link', { name: 'Atividades', exact: true }).click();
  for (const assignment of [exercise, project]) {
    await studentSelect(assignment);
    await expect(
      student.getByText('Feedback E2E publicado ' + marker, { exact: true })
    ).toBeVisible();
    await expect(
      student.getByRole('heading', { name: /Resultado: 8.5 \/ 10/ })
    ).toBeVisible();
  }
  await button(teacher, 'Sair').click();
  await expect(teacher.getByLabel('E-mail', { exact: true })).toBeVisible();
  await login(teacher, 'TEACHER');
  step = 'authorization-isolation';
  const isolated = await api(
    teacher,
    '/education/organizations/' + org + '/classrooms',
    'POST',
    { name: 'E2E isolamento ' + marker }
  );
  expect(isolated.status).toBe(201);
  const isolatedBase =
    '/education/organizations/' +
    org +
    '/classrooms/' +
    isolated.data.classroomId;
  expect((await api(teacher, isolatedBase)).status).toBe(200);
  expect((await api(student, isolatedBase + '/progress')).status).toBe(404);
  expect(
    (
      await api(
        student,
        base + '/assignments/' + exercise.assignmentId + '/submissions'
      )
    ).status
  ).toBe(404);
  expect(
    (
      await api(
        student,
        '/education/organizations/' + org + '/classrooms',
        'POST',
        { name: 'Unauthorized synthetic attempt' }
      )
    ).status
  ).toBe(404);
  expect(
    (
      await fetch(
        'https://devleague-api-pilot.onrender.com/api/v1/education/workspace'
      )
    ).status
  ).toBe(401);
  step = 'responsive-hosted';
  for (const width of [1440, 768, 320]) {
    await student.setViewportSize({ width, height: 1000 });
    await student.screenshot({
      path: root + '/student-real-' + width + '.png',
      fullPage: true
    });
    expect(
      await student.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width);
  }
  expect(errors).toEqual([]);
  expect(
    consoleErrors.filter((e) => !e.text.startsWith('Failed to load resource:'))
  ).toEqual([]);
  await writeFile(
    root + '/report.json',
    JSON.stringify(
      {
        result: 'PASS',
        frontend: origin,
        api: 'https://devleague-api-pilot.onrender.com',
        httpInterception: false,
        accounts: 'dedicated synthetic adults',
        flows: [
          'hosted-login',
          'profile-consent',
          'classroom-enrollment',
          'exercise-project-publication',
          'monaco-draft',
          'milestones-repository-submission',
          'private-review',
          'rubric-grade',
          'published-feedback',
          'refresh',
          'signout-signin-persistence',
          'classroom-isolation',
          'student-role-denial'
        ],
        viewports: [1440, 768, 320],
        pageErrors: errors,
        consoleErrors
      },
      null,
      2
    )
  );
  console.log(
    'PASS real hosted reauthentication, isolation and responsive layouts'
  );
} catch (e) {
  await teacher.screenshot({
    path: root + '/failure-teacher.png',
    fullPage: true
  });
  let message = String(e.message);
  for (const key of [
    'TEST_HOSTED_SHARE_URL',
    'TEST_TEACHER_PASSWORD',
    'TEST_STUDENT_PASSWORD',
    'SUPABASE_TEST_ADMIN_KEY',
    'DATABASE_URL'
  ])
    if (process.env[key])
      message = message.replaceAll(process.env[key], '[redacted]');
  console.error(
    'FAILED step',
    step,
    message.split('\n').slice(0, 4).join('\n')
  );
  process.exitCode = 1;
} finally {
  await browser.close();
  await sql.end({ timeout: 1 });
}
