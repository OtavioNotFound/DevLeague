// Real connected account, read-only. No mocked catalog is counted as hosted acceptance.
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const origin = process.env.TEST_FRONTEND_ORIGIN || 'http://127.0.0.1:5173';
const hosted = /^https:\/\/dev-league-[a-z0-9]+-otavio-moury-s-projects\.vercel\.app$/.test(origin);
assert.ok(hosted || ['http://127.0.0.1:5173', 'http://localhost:5173'].includes(origin));
if (hosted) assert.ok(process.env.VERCEL_OIDC_TOKEN);
process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE || '/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env');
const root = process.env.LIBRARY_REPORT_DIRECTORY || 'output/playwright/library';
await mkdir(root, { recursive: true });
const secrets = Object.entries(process.env).filter(([key]) => key.startsWith('TEST_') || key === 'VERCEL_OIDC_TOKEN').map(([,value]) => value).filter(Boolean);
const clean = text => secrets.reduce((s,value) => s.split(value).join('[redacted]'), String(text));
const checks = [], errors = [];
let browser, page, stage = 'launch';
try {
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chromium' });
  const context = await browser.newContext({ viewport: { width:1440, height:1000 }, locale:'pt-BR' });
  if (hosted) await context.route(origin+'/**', route => route.continue({ headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN } }));
  page = await context.newPage();
  page.on('pageerror', error => errors.push(clean(error.message)));
  page.on('console', message => { if(message.type() === 'error') errors.push(clean(message.text())); });
  stage = 'login';
  await page.goto(origin+'/collections');
  await page.getByLabel('E-mail',{exact:true}).fill(process.env.TEST_STUDENT_EMAIL);
  await page.getByLabel('Senha',{exact:true}).fill(process.env.TEST_STUDENT_PASSWORD);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page.locator('.collection-list a').first()).toBeVisible({timeout:60000});
  assert.equal(new URL(page.url()).pathname,'/collections');
  await page.reload(); await expect(page.locator('.collection-list a').first()).toBeVisible();
  checks.push('Destino Coleções preservado pelo login e refresh');
  stage = 'collections';
  const entries = await page.locator('.collection-list a').evaluateAll(links => links.map(link => ({href:link.getAttribute('href'), title:link.querySelector('h2').textContent, count:Number(link.querySelector('.collection-body > span').textContent.split(' ')[0])})));
  assert.ok(entries.length);
  for (const entry of entries) {
    await page.goto(origin+entry.href);
    await expect(page.locator('.library-rows a').first()).toBeVisible();
    await expect(page.getByLabel('Tema',{exact:true})).toHaveValue(entry.title);
    await expect(page.locator('.library-rows a')).toHaveCount(entry.count);
  }
  checks.push('Todos os links de coleção abrem o filtro e a contagem correspondentes');
  stage='filters';
  await page.goto(origin+'/practice');await expect(page.locator('.library-rows a').first()).toBeVisible();
  const total = await page.locator('.library-rows a').count();
  await page.getByLabel('Rascunhos',{exact:true}).selectOption('with');const withDraft=await page.locator('.library-rows a').count();
  await page.getByLabel('Rascunhos',{exact:true}).selectOption('without');assert.equal(withDraft+await page.locator('.library-rows a').count(),total);
  await page.getByRole('button',{name:'Limpar filtros',exact:true}).click();
  await page.getByLabel('Buscar por título ou tema',{exact:true}).fill('zz-sem-resultado');
  await expect(page.locator('.standard-empty')).toBeVisible();await expect(page.locator('.library-rows a')).toHaveCount(0);
  await page.getByRole('button',{name:'Mostrar todos os desafios',exact:true}).click();await expect(page.locator('.library-rows a')).toHaveCount(total);
  const firstTitle=await page.locator('.library-title strong').first().textContent();
  const difficulty=await page.locator('.library-rows .standard-difficulty').first().textContent();
  await page.getByLabel('Buscar por título ou tema',{exact:true}).fill(firstTitle);
  await page.getByLabel('Dificuldade',{exact:true}).selectOption(difficulty);
  await expect(page.locator('.library-rows a').first()).toContainText(firstTitle);
  await page.reload();await expect(page.getByLabel('Dificuldade',{exact:true})).toHaveValue(difficulty);
  await expect(page.locator('.library-rows a').first()).toContainText(firstTitle);
  checks.push('Busca+dificuldade, filtros com/sem rascunho, vazio recuperável e filtros após refresh');
  stage='responsive';
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({width,height:1000});
    for(const view of ['library','collections','drafts','editor']) {
      await page.goto(origin+(view==='collections'?'/collections':view==='drafts'?'/practice?draft=with':'/practice'));
      await expect(page.locator('.library-heading')).toBeVisible();
      if(view==='editor') {
        await page.locator('.library-rows a').first().click();
        if(width<1024)await page.getByRole('button',{name:'Editor',exact:true}).click();
        await expect(page.getByRole('textbox',{name:'Código da solução',exact:true})).toBeVisible();
      }
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),view+' overflow '+width);
      await page.screenshot({path:`${root}/${view}-${width}.png`,fullPage:true});
    }
  }
  checks.push('Biblioteca, Coleções, rascunhos e editor em 1440/1024/768/390/320 sem overflow');
  stage='keyboard';
  await page.setViewportSize({width:1440,height:1000});await page.goto(origin+'/practice');
  const row=page.locator('.library-rows a').first();await expect(row).toBeVisible();await row.focus();await expect(row).toBeFocused();await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox',{name:'Código da solução',exact:true})).toBeVisible();
  await page.getByRole('navigation',{name:'Trocar produto',exact:true}).getByRole('link',{name:'Education',exact:true}).click();
  await expect(page.locator('.classroom-home')).toBeVisible();await page.reload();await expect(page.locator('.classroom-home')).toBeVisible();
  checks.push('Linha abre com Enter; Education e sessão preservados após refresh');
  assert.deepEqual(errors,[]);
  await writeFile(root+'/report.json',JSON.stringify({result:'PASS',origin,checks,errors},null,2));
  console.log(JSON.stringify({result:'PASS',checks,errors},null,2));
} catch(error) {
  const report={result:'FAIL',stage,error:clean(error.message),checks,errors};
  await writeFile(root+'/report.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));process.exitCode=1;
} finally {await browser?.close();}
