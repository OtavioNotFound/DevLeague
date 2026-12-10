// Read-only application layout evidence with existing authorized synthetic accounts.
import assert from 'node:assert/strict';
import {chromium,expect as baseExpect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const expect=baseExpect.configure({timeout:30000});
const origin=process.env.TEST_FRONTEND_ORIGIN || 'http://127.0.0.1:5173';
const hosted=/^https:\/\/dev-league-[a-z0-9]+-otavio-moury-s-projects\.vercel\.app$/.test(origin);
assert.ok(hosted || ['http://127.0.0.1:5173','http://localhost:5173'].includes(origin));
if(hosted)assert.ok(process.env.VERCEL_OIDC_TOKEN);
process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE || '/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env');
const root=process.env.PRODUCT_REPORT_DIRECTORY || 'output/playwright/products/after';await mkdir(root,{recursive:true});
const secrets=Object.entries(process.env).filter(([k])=>k.startsWith('TEST_')||k==='VERCEL_OIDC_TOKEN').map(([,v])=>v).filter(Boolean);
const sanitize=value=>secrets.reduce((result,value)=>result.split(value).join('[redacted]'),String(value));
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chromium'}),checks=[],errors=[],consoleErrors=[];
let stage='login';
try {
 for(const role of ['STUDENT','TEACHER']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'pt-BR'});
  if(hosted)await context.route(origin+'/**',route=>route.continue({headers:{...route.request().headers(),'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}}));
  const page=await context.newPage();page.on('pageerror',e=>errors.push(sanitize(e.message)));page.on('console',m=>{if(m.type()==='error')consoleErrors.push(sanitize(m.text()));});
  await page.goto(origin+'/home');await page.getByLabel('E-mail',{exact:true}).fill(process.env[`TEST_${role}_EMAIL`]);await page.getByLabel('Senha',{exact:true}).fill(process.env[`TEST_${role}_PASSWORD`]);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page.locator('.standard-pillars')).toBeVisible({timeout:60000});
  for(const width of [1440,1024,768,390,320]) {
   stage=role+'-'+width;await page.setViewportSize({width,height:1000});
   if(role==='STUDENT')for(const name of ['home','catalog','collections','workspace']) {
    await page.goto(origin+(name==='home'?'/home':name==='collections'?'/collections':'/practice'));
    await expect(page.locator(name==='home'?'.standard-pillars a':name==='collections'?'.collection-list a':'.library-rows a').first()).toBeVisible();
    if(name==='workspace'){await page.locator('.standard-list a').first().click();if(width<1024)await page.getByRole('button',{name:'Editor',exact:true}).click();await expect(page.getByRole('textbox',{name:'Código da solução',exact:true})).toBeVisible();}
    if(name==='home')await expect(page.locator('.overview-resume-status')).toHaveCount(0);
    await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Standard '+name+' overflow '+width);await page.screenshot({path:`${root}/standard-${name}-${width}.png`,fullPage:true});
    if(name==='workspace'&&width===1440){await page.getByRole('button',{name:'Usar Monaco',exact:true}).click();await expect(page.locator('.monaco-editor')).toBeVisible();await page.screenshot({path:root+'/standard-monaco-1440.png',fullPage:true});}
   }
   await page.goto(origin+'/education?educationView=home');await expect(page.locator('.classroom-home')).toBeVisible();
   if(role==='TEACHER'){await expect(page.locator('.classroom-review-inbox [role="status"]')).toHaveCount(0);await expect(page.locator('.classroom-review-inbox [role="alert"]')).toHaveCount(0);}
   else await expect(page.locator('.classroom-activities button').first()).toBeVisible();
   await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Education '+role+' overflow '+width);await page.screenshot({path:`${root}/education-${role.toLowerCase()}-${width}.png`,fullPage:true});
  }
  checks.push(role+': contexto original da turma preservado, cinco larguras; '+(role==='STUDENT'?'Biblioteca, Coleções, editor/fallback e Monaco reais':'painel e inbox da atividade selecionada reais'));
  await context.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);
 const report={result:'PASS',origin,mode:'Contas reais, somente leitura, sem respostas fabricadas',widths:[1440,1024,768,390,320],checks,errors,consoleErrors};await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
} catch(error){const report={result:'FAIL',stage,error:sanitize(error.message),checks,errors,consoleErrors};await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));process.exitCode=1;}
finally{await browser.close();}
