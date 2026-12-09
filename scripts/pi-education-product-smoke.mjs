import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const directory = 'output/playwright/education-product';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [],
  failures = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => {
  if (r.status() >= 400 && !r.url().endsWith('/favicon.ico'))
    failures.push(r.status() + ' ' + r.url());
});
const button = (name) => page.getByRole('button', { name, exact: true });
try {
  await page.goto('http://localhost:5173/education?mode=preview');
  await expect(
    page.getByRole('heading', { name: 'Visão da turma' })
  ).toBeVisible();
  await page.screenshot({
    path: directory + '/after-home.png',
    fullPage: true
  });
  await page.getByRole('link', { name: /Correções/ }).click();
  await button(/Transformando listas/).click();
  await page.getByLabel(/Pontos — Clareza/).fill('8.5');
  await page
    .getByLabel('Feedback manual')
    .fill('Boa solução. Explique também o caso de lista vazia.');
  await button('Salvar feedback').click();
  await button('Aluno').click();
  await page.getByRole('link', { name: 'Atividades', exact: true }).click();
  await button(/Transformando listas/).click();
  await expect(page.getByText('Boa solução.', { exact: false })).toHaveCount(0);
  await button('Professor').click();
  await page.getByRole('link', { name: /Correções/ }).click();
  await button(/Transformando listas/).click();
  await button('Salvar feedback').click();
  await button('Publicar feedback').click();
  await button('Próxima entrega').click();
  await expect(
    page.getByRole('heading', { name: 'Marina · perfil fictício', exact: true })
  ).toBeVisible();
  await page.getByLabel(/Pontos — Clareza/).fill('9');
  await page.getByLabel('Feedback manual').fill('Boa organização do laço.');
  await button('Salvar feedback').click();
  await button('Publicar feedback').click();
  await page
    .getByLabel('Estado do feedback', { exact: true })
    .selectOption('published');
  await expect(page.getByRole('button', { name: /Marina/ })).toBeVisible();
  await page.getByLabel('Buscar aluno').fill('inexistente');
  await expect(page.getByText(/Nenhuma entrega nesta seleção/)).toBeVisible();
  await page.getByLabel('Buscar aluno').fill('');
  await page.screenshot({
    path: directory + '/after-review.png',
    fullPage: true
  });
  await button('Aluno').click();
  await page.getByRole('link', { name: 'Atividades', exact: true }).click();
  await button(/Transformando listas/).click();
  await expect(page.getByText(/Resultado: 8.5/)).toBeVisible();
  await button('Professor').click();
  await page.getByRole('link', { name: 'Turmas', exact: true }).click();
  await button('Criar turma').click();
  await page.getByLabel('Nome da turma').fill('Turma fictícia B');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Criar turma', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Turma fictícia B' })
  ).toBeVisible();
  async function create(project) {
    await page.getByRole('link', { name: 'Atividades', exact: true }).click();
    await button('Criar atividade').click();
    await page
      .getByLabel('Tipo de atividade')
      .selectOption(project ? 'software_project' : 'coding_exercise');
    await page
      .getByLabel('Título da atividade')
      .fill(project ? 'Projeto de teste' : 'Exercício de teste');
    await button('Continuar').click();
    await page
      .getByLabel('Orientações', { exact: true })
      .fill('Descreva sua solução e suas decisões.');
    if (project) {
      await page
        .getByLabel('Requisitos funcionais')
        .fill('Cadastrar e pesquisar livros.');
      await page
        .getByLabel('Entregáveis obrigatórios')
        .fill('Repositório e README.');
      await button('Adicionar marco').click();
      await page
        .getByLabel('Nome do marco 1', { exact: true })
        .fill('Protótipo');
      await page
        .getByLabel('Descrição do marco 1', { exact: true })
        .fill('Fluxo inicial');
    }
    await button('Continuar').click();
    await button('Adicionar critério').click();
    await page
      .getByLabel('Nome do critério 1', { exact: true })
      .fill('Clareza');
    await page.getByLabel('Pontos máximos 1', { exact: true }).fill('10');
    await page
      .getByLabel('Descrição do critério 1', { exact: true })
      .fill('Organização');
    await page.screenshot({
      path:
        directory + (project ? '/author-project.png' : '/author-exercise.png'),
      fullPage: true
    });
    await button('Salvar rascunho').click();
    await button('Publicar atividade').click();
    await expect(page.getByRole('status')).toContainText('Atividade publicada');
    await button('Aluno').click();
    await page.getByRole('link', { name: 'Atividades', exact: true }).click();
    await button(project ? /Projeto de teste/ : /Exercício de teste/).click();
    if (project) {
      await page
        .getByLabel('URL do repositório')
        .fill('https://github.com/example/project');
      await page.getByLabel('Branch ou commit', { exact: true }).fill('main');
      await page.getByLabel('Protótipo', { exact: true }).check();
    } else {
      await page
        .getByLabel('Código da solução', { exact: true })
        .fill('const resposta = 42;');
      await button('Usar Monaco').click();
      await expect(page.locator('.monaco-editor')).toBeVisible();
      await button('Usar editor de texto').click();
      await expect(
        page.getByLabel('Código da solução', { exact: true })
      ).toHaveValue('const resposta = 42;');
    }
    await button('Salvar rascunho e progresso').click();
    page.once('dialog', (d) => d.accept());
    await button('Enviar solução').click();
    await expect(page.getByRole('status')).toContainText('Solução enviada');
    await page.screenshot({
      path:
        directory +
        (project ? '/student-project.png' : '/student-exercise.png'),
      fullPage: true
    });
    await button('Professor').click();
  }
  await create(false);
  await create(true);
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(
      'http://localhost:5173/education?mode=preview&educationView=activities'
    );
    await expect(
      page.getByRole('heading', { name: 'Atividades', exact: true })
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const sizes = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth
    }));
    expect(sizes.scroll).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: directory + '/activities-' + width + '.png',
      fullPage: true
    });
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button('Criar atividade').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(button('Criar atividade')).toBeFocused();
  await button('Criar atividade').click();
  await page
    .getByLabel('Título da atividade', { exact: true })
    .fill('Rascunho protegido');
  page.once('dialog', (confirmation) => confirmation.dismiss());
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  page.once('dialog', (confirmation) => confirmation.accept());
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(button('Criar atividade')).toBeFocused();
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(
    () => getComputedStyle(document.activeElement).outlineStyle
  );
  expect(focus).not.toBe('none');
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
  await writeFile(
    directory + '/report.json',
    JSON.stringify(
      {
        result: 'PASS',
        viewports: [1440, 768, 320],
        errors,
        failures,
        flows: [
          'review-private-published',
          'classroom',
          'exercise-author-submit-monaco',
          'project-author-submit',
          'refresh',
          'keyboard-dialog',
          'reduced-motion'
        ]
      },
      null,
      2
    )
  );
  console.log('PASS Education product browser flows');
} finally {
  await browser.close();
}
