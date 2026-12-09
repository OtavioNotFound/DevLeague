import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome' });
const org = '10000000-0000-4000-8000-000000000001',
  cls = '10000000-0000-4000-8000-000000000002',
  aid = '10000000-0000-4000-8000-000000000003';
const sid = '10000000-0000-4000-8000-000000000004';
const assignment = {
  assignmentId: aid,
  title: 'Exercício do contrato',
  instructions: 'Explique sua solução.',
  version: 1,
  publishedAt: '2026-12-08T12:00:00Z',
  configuration: {
    type: 'coding_exercise',
    language: 'javascript',
    rubric: [
      {
        name: 'Clareza',
        maximumPoints: 10,
        description: 'Explique sua solução.'
      }
    ]
  }
};
try {
  for (const role of ['TEACHER', 'STUDENT']) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(
      ({ sid }) => {
        const encode = (v) => btoa(JSON.stringify(v));
        const token =
          encode({ alg: 'HS256', typ: 'JWT' }) +
          '.' +
          encode({ sub: sid, exp: Math.floor(Date.now() / 1000) + 3600 }) +
          '.c3ludGhldGlj';
        sessionStorage.setItem(
          'sb-pfyhseakxuhbcskauuii-auth-token',
          JSON.stringify({
            access_token: token,
            refresh_token: 'fixture-only',
            expires_at: Math.floor(Date.now() / 1000) + 3600,
            expires_in: 3600,
            token_type: 'bearer',
            user: {
              id: sid,
              aud: 'authenticated',
              role: 'authenticated',
              email: 'adult@example.test',
              app_metadata: {},
              user_metadata: {},
              created_at: '2026-12-08T12:00:00Z'
            }
          })
        );
      },
      { sid }
    );
    await page.route('**/api/v1/**', async (route) => {
      const path = new URL(route.request().url()).pathname;
      let data;
      if (path.endsWith('/me'))
        data = {
          id: sid,
          username: 'Perfil sintético',
          eligibility: { eligible: true }
        };
      else if (path.endsWith('/education/workspace'))
        data = {
          memberships: [
            {
              organizationId: org,
              name: 'Organização de contrato',
              role,
              classrooms: [{ classroomId: cls, name: 'Turma de contrato' }]
            }
          ]
        };
      else if (path.endsWith('/progress'))
        data = [
          {
            assignmentId: aid,
            title: assignment.title,
            configuration: assignment.configuration,
            publishedVersion: 1,
            publishedAt: assignment.publishedAt
          }
        ];
      else if (path.endsWith('/submissions'))
        data = [
          {
            submission: {
              studentId: sid,
              body: 'const total = 1;',
              assignmentVersion: 1
            },
            configuration: assignment.configuration,
            feedback: null
          },
          {
            submission: {
              studentId: '10000000-0000-4000-8000-000000000005',
              body: 'const total = 2;',
              assignmentVersion: 1
            },
            configuration: assignment.configuration,
            feedback: null
          }
        ];
      else if (path.endsWith('/assignments/' + aid))
        data = { assignment, draft: null, submission: null, feedback: null };
      else if (path.endsWith('/classrooms/' + cls))
        data = {
          assignments: [assignment],
          enrollments: [{ studentId: sid }],
          projectProgress: []
        };
      else throw Error('Unexpected fixture request ' + path);
      await route.fulfill({ json: data });
    });
    await page.goto('http://localhost:5173/education?educationView=activities');
    if (role === 'TEACHER') {
      await expect(
        page.getByRole('heading', { name: 'Atividades', exact: true })
      ).toBeVisible();
      await expect(page.getByLabel('Buscar aluno')).toBeVisible();
      await page
        .getByRole('button', { name: 'Próxima entrega', exact: true })
        .click();
      await expect(
        page.locator('.review-selected code[title="10000000-0000-4000-8000-000000000005"]')
      ).toBeVisible();
      await page.getByRole('link', { name: 'Turmas', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Alunos matriculados' })
      ).toBeVisible();
    } else {
      await page.getByLabel('Situação da atividade', { exact: true }).selectOption('submitted');
      await expect(page.locator('.edu-list button')).toHaveCount(0);
      await expect(page.getByText('Nenhuma atividade nesta seleção.', { exact: false })).toBeVisible();
      await page.getByLabel('Situação da atividade', { exact: true }).selectOption('pending');
      await expect(page.locator('.edu-list button')).toHaveCount(1);
      await expect(
        page.getByRole('heading', { name: 'Atividades', exact: true })
      ).toBeVisible();
      await page.getByRole('button', { name: /Exercício do contrato/ }).click();
      await expect(
        page.getByLabel('Código da solução', { exact: true })
      ).toBeVisible();
      await page.getByRole('navigation', { name: 'Navegação de Education', exact: true }).getByRole('link', { name: 'Visão da turma', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Meu trabalho na turma' })
      ).toBeVisible();
    }
    await page.reload();
    await expect(
      page.getByRole('heading', {
        name:
          role === 'TEACHER' ? 'Alunos matriculados' : 'Meu trabalho na turma',
        exact: true
      })
    ).toBeVisible();
    for (const width of [1440, 768, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.screenshot({
        path:
          'output/playwright/education-product/connected-contract-' +
          role +
          '-' +
          width +
          '.png',
        fullPage: true
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
    await context.close();
    console.log('PASS mocked API presentation', role);
  }
} finally {
  await browser.close();
}
