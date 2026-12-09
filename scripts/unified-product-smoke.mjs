import assert from 'node:assert/strict';
import { chromium, expect as baseExpect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const expect = baseExpect.configure({ timeout: 15000 });
const origin = process.env.TEST_FRONTEND_ORIGIN || 'http://localhost:5173';
const root = process.env.UNIFIED_REPORT_DIRECTORY || 'output/playwright/unified/after';
await mkdir(root, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [], checks = [];
page.on('pageerror', error => errors.push(error.message));
async function openMenu() {
  const menu = page.getByRole('button', { name: /^Menu/ });
  if (await menu.isVisible()) await menu.click();
}
async function globalLink(name) {
  if(name === 'Education' || name === 'Standard') return page.getByRole('navigation',{name:'Trocar produto',exact:true}).getByRole('link',{name,exact:true}).click();
  if(await page.locator('.product-education').count()) await globalLink('Standard');
  await openMenu();
  await page.getByRole('navigation',{name:'Navegação principal',exact:true}).getByRole('link',{name:name==='Prática'?'Desafios':name,exact:true}).click();
}
async function educationLink(name) {
  await openMenu();
  await page.getByRole('navigation', { name: 'Navegação de Education', exact: true }).getByRole('link', { name, exact: true }).click();
}
let stage = 'shared-home';
try {
  await page.goto(origin + '/home?mode=preview');
  await expect(page.getByRole('heading', { name: 'Sua prática' })).toBeVisible();
  await globalLink('Prática');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('link', { name: /A conta da expedição Transforme/ }).click();
  const solution = () => page.getByRole('textbox', { name: 'Código da solução', exact: true });
  const code = 'function custoTotal(quantidade, preco) { return quantidade * preco; }\n// apresentação 11/12';
  await solution().fill(code);
  await page.getByRole('button', { name: 'Salvar rascunho', exact: true }).click();
  await globalLink('Início');
  await expect(page.getByRole('link', { name: /Continuar rascunho/ })).toBeVisible();
  await page.getByRole('link', { name: /Continuar rascunho/ }).click();
  await expect(solution()).toHaveValue(code);
  await page.reload();
  await expect(solution()).toHaveValue(code);
  checks.push('Hub Standard → catálogo → salvar → início → retomar → refresh');
  stage = 'education-context';
  await globalLink('Education');
  await educationLink('Turmas');
  await page.getByRole('button', { name: 'Criar turma', exact: true }).click();
  await page.getByLabel('Nome da turma', { exact: true }).fill('Turma da apresentação');
  await page.getByRole('dialog').getByRole('button', { name: 'Criar turma', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Turma da apresentação', exact: true })).toBeVisible();
  await globalLink('Prática');
  await globalLink('Education');
  await educationLink('Turmas');
  await expect(page.getByRole('heading', { name: 'Turma da apresentação', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Aluno', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Navegação de Education', exact: true }).getByRole('link', { name: /Correções/ })).toHaveCount(0);
  checks.push('Dados Education em memória sobrevivem à troca de área; navegação de aluno não oferece correções');
  await globalLink('Início');
  await expect(page.getByRole('heading', { name: 'Sua prática' })).toBeVisible();
  stage = 'responsive';
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [name, path] of [['home', '/home'], ['catalog', '/practice'], ['workspace', '/practice/conta-da-expedicao'], ['teacher', '/education']]) {
      await page.goto(origin + path + '?mode=preview');
      if (name === 'workspace' && width < 1024) await page.getByRole('button', { name: 'Editor', exact: true }).click();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${width}: overflow`);
      await page.screenshot({ path: `${root}/${name}-${width}.png`, fullPage: true });
    }
    await page.getByRole('button', { name: 'Aluno', exact: true }).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: `${root}/student-${width}.png`, fullPage: true });
    if (width <= 768) {
      await openMenu();
      await expect(page.getByRole('navigation', { name: 'Navegação de Education', exact: true })).toBeVisible();
      await page.screenshot({ path: `${root}/navigation-${width}.png`, fullPage: true });
      await page.getByRole('navigation', { name: 'Navegação de Education', exact: true }).getByRole('link', { name: 'Visão da turma', exact: true }).focus();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: /^Menu/ })).toBeFocused();
      await openMenu();
      await page.getByRole('navigation',{name:'Navegação de Education',exact:true}).getByRole('link',{name:'Turmas',exact:true}).click();
      await expect(page.getByRole('button',{name:'Menu',exact:true})).toHaveAttribute('aria-expanded','false');
    }
  }
  checks.push('1440/1024/768/390/320: home, catálogo, workspace, professor e aluno sem overflow; menu e Escape');
  stage = 'account-and-motion';
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(origin + '/home?mode=preview');
  await page.locator('.app-account summary').click();
  await expect(page.getByText('Demonstração local', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.app-account')).not.toHaveAttribute('open');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const motion = await page.getByRole('link', { name: /Escolher um desafio|Continuar rascunho/ }).evaluate(el => getComputedStyle(el).transitionDuration);
  assert.ok(motion.split(',').every(value => parseFloat(value) === 0));
  checks.push('Menu de conta compartilhado, Escape, reduced motion e foco de rota');
  assert.deepEqual(errors, []);
  await writeFile(root + '/unified-report.json', JSON.stringify({ result: 'PASS', mode: 'Demonstração explícita; sem comprovação de persistência hospedada', checks, viewports: [1440,1024,768,390,320], errors }, null, 2));
  console.log(JSON.stringify({ result: 'PASS', checks, errors }, null, 2));
} catch (error) {
  await page.screenshot({ path: root + '/failure.png', fullPage: true }).catch(() => {});
  await writeFile(root + '/unified-report.json', JSON.stringify({ result: 'FAIL', stage, checks, error: error.message, errors }, null, 2));
  console.log(JSON.stringify({ result: 'FAIL', stage, message: error.message, checks }, null, 2));
  process.exitCode = 1;
} finally { await browser.close(); }
