import assert from 'node:assert/strict';
import {chromium,expect} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE);
const origin='https://dev-league-4c6hj0cbs-otavio-moury-s-projects.vercel.app';
assert.ok(process.env.VERCEL_OIDC_TOKEN);
const browser=await chromium.launch();
const consoleErrors=[],pageErrors=[];
await mkdir('output/playwright/maturity/preview',{recursive:true});
try {
 for(const role of ['TEACHER','STUDENT']) {
  const context=await browser.newContext();
  await context.route(origin+'/**',route=>route.continue({headers:{...route.request().headers(),'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}}));
  const page=await context.newPage();
  page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
  page.on('pageerror',error=>pageErrors.push(error.message));
  await page.goto(origin+'/home');
  await page.getByLabel('E-mail',{exact:true}).fill(process.env[`TEST_${role}_EMAIL`]);
  await page.getByLabel('Senha',{exact:true}).fill(process.env[`TEST_${role}_PASSWORD`]);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Qual é o próximo passo?'})).toBeVisible({timeout:60000});
  const nav=name=>page.getByRole('navigation',{name:'Navegação principal',exact:true}).getByRole('link',{name,exact:true}).click();
  await nav('Desafios');await expect(page.locator('.standard-list a').first()).toBeVisible();
  await page.locator('.standard-list a').first().click();
  await page.getByRole('button',{name:'Usar Monaco',exact:true}).click();
  await expect(page.locator('.monaco-editor')).toBeVisible();
  await nav('Education');await expect(page.getByRole('navigation',{name:'Navegação de Education',exact:true})).toBeVisible();
  await context.close();
 }
 assert.deepEqual(consoleErrors,[]);assert.deepEqual(pageErrors,[]);
 const report={result:'PASS',roles:['TEACHER','STUDENT'],checks:['Protected Preview actual home/catalog/Monaco/Education navigation'],consoleErrors,pageErrors};
 await writeFile('output/playwright/maturity/preview/console-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
} finally {await browser.close();}
