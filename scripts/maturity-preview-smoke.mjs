// Protected Preview inspection: real development services and existing synthetic accounts.
import assert from 'node:assert/strict';
import { chromium, expect as baseExpect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const expect=baseExpect.configure({timeout:30000});
process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE || '.env');
const sanitize=value=>Object.entries(process.env).filter(([key])=>key.startsWith('TEST_')).reduce((text,[,value])=>value?text.split(value).join('[redacted]'):text,String(value)).split(process.env.VERCEL_OIDC_TOKEN || 'not-a-token').join('[redacted]');
const origin='https://dev-league-4c6hj0cbs-otavio-moury-s-projects.vercel.app',root='output/playwright/maturity/preview';
const oidc=process.env.VERCEL_OIDC_TOKEN;
if(!oidc) throw Error('Authorized project development OIDC environment is required.');
await mkdir(root,{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome'});
const checks=[],errors=[];
const requestHeaders={'x-vercel-trusted-oidc-idp-token':oidc};
for(const path of ['/api/v1/health','/api/v1/health/ready']) {
 const response=await fetch(origin+path,{headers:requestHeaders,signal:AbortSignal.timeout(60000)});
 assert.equal(response.status,200);checks.push(path+': 200 via protected Preview proxy');
}
async function api(page,path) {
 return page.evaluate(async path=>{
  const session=Object.keys(sessionStorage).filter(key=>key.startsWith('sb-')&&key.endsWith('-auth-token')).map(key=>JSON.parse(sessionStorage.getItem(key))).find(value=>value?.access_token);
  const response=await fetch('/api/v1'+path,{signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+session.access_token}});
  if(!response.ok) throw Error('Read-only inspection API status '+response.status);
  return response.json();
 },path);
}
let stage='login';
try {
 for(const role of ['TEACHER','STUDENT']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  await context.route(origin+'/**',route=>route.continue({headers:{...route.request().headers(),...requestHeaders}}));
  const page=await context.newPage();
  page.on('pageerror',()=>errors.push('Application JavaScript error'));
  await page.goto(origin+'/home');
  await page.getByLabel('E-mail',{exact:true}).fill(process.env[`TEST_${role}_EMAIL`]);
  await page.getByLabel('Senha',{exact:true}).fill(process.env[`TEST_${role}_PASSWORD`]);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Qual é o próximo passo?'})).toBeVisible({timeout:60000});
  await expect(page.locator('.home-practice .home-recovery')).toHaveCount(0);
  const workspace=await api(page,'/education/workspace');
  const membership=workspace.memberships.find(item=>item.role===role&&item.classrooms.some(c=>c.name.startsWith('Apresentação UX')));
  assert.ok(membership);
  const classroom=membership.classrooms.find(c=>c.name.startsWith('Apresentação UX'));
  const path=`/education/organizations/${membership.organizationId}/classrooms/${classroom.classroomId}`;
  const data=await api(page,path+(role==='STUDENT'?'/progress':''));
  const assignments=role==='TEACHER'?data.assignments:data;
  const assignment=assignments.filter(item=>item.title.startsWith('Exercício UX')).toSorted((a,b)=>b.title.localeCompare(a.title))[0];
  assert.ok(assignment);
  const url=`/education?educationView=${role==='TEACHER'?'reviews':'activities'}&organization=${membership.organizationId}&classroom=${classroom.classroomId}&activity=${assignment.assignmentId}`;
  stage='responsive-'+role;
  await page.goto(origin+url);
  await expect(page.getByRole('heading',{name:role==='TEACHER'?'Entregas e feedback':assignment.title,exact:true})).toBeVisible();
  if(role==='TEACHER') await expect(page.locator('.review-selected').getByText('Feedback publicado',{exact:true})).toBeVisible();
  else await expect(page.locator('.student-work .feedback')).toBeVisible();
  for(const width of [1440,1024,768,390,320]) {
   await page.setViewportSize({width,height:1000});
   await page.evaluate(()=>scrollTo(0,0));
   await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),role+' overflow at '+width);
   await page.screenshot({path:`${root}/${role.toLowerCase()}-${width}.png`,fullPage:true});
  }
  checks.push(role+': rota direta e 1440/1024/768/390/320 sem overflow');
  await page.setViewportSize({width:1440,height:1000});
  const nav=name=>page.getByRole('navigation',{name:'Navegação principal',exact:true}).getByRole('link',{name,exact:true}).click();
  await nav('Standard'); await nav('Education');
  await expect(page).toHaveURL(new RegExp('activity='+assignment.assignmentId));
  await expect(page.getByRole('heading',{name:role==='TEACHER'?'Entregas e feedback':assignment.title,exact:true})).toBeVisible();
  if(role==='TEACHER') await expect(page.locator('.review-selected').getByText('Feedback publicado',{exact:true})).toBeVisible();
  else await expect(page.locator('.student-work .feedback')).toBeVisible();
  checks.push(role+': troca entre áreas conserva turma, atividade e seção');
  if(role==='STUDENT') {
   stage='partial-home-error';
   await page.route('**/api/v1/education/workspace',route=>route.abort('failed'));
   await nav('Início');
   await expect(page.locator('.home-education').getByRole('alert')).toBeVisible();
   await expect(page.getByRole('link',{name:/Continuar rascunho/})).toBeVisible();
   await page.unroute('**/api/v1/education/workspace');
   await page.getByRole('button',{name:'Atualizar vínculos',exact:true}).click();
   await expect(page.locator('.home-education .home-recovery')).toHaveCount(0);
   checks.push('Falha real de transporte institucional conserva home Standard; retry explícito recupera vínculos reais');
   stage='preview-catalog';
   await nav('Desafios');
   const catalog=(await api(page,'/problems?limit=100')).items;
   assert.ok(catalog.length);
   await expect(page.locator('.standard-list a')).toHaveCount(catalog.length);
   await page.getByLabel('Rascunhos',{exact:true}).selectOption('with');
   await expect(page.locator('.standard-list a').first()).toContainText('Retomar');
   const draftCount=await page.locator('.standard-list a').count();
   await page.getByLabel('Rascunhos',{exact:true}).selectOption('without');
   assert.equal(await page.locator('.standard-list a').count(),catalog.length-draftCount);
   await page.getByLabel('Rascunhos',{exact:true}).selectOption('');
   await expect(page.locator('.standard-open').first()).toBeVisible();
   checks.push('Catálogo autenticado corresponde à API real; filtros com/sem rascunho e ações Abrir/Retomar do novo commit');
   stage='preview-save';
   await page.locator('.standard-list a').first().click();
   const text=()=>page.getByRole('textbox',{name:'Código da solução',exact:true});
   await expect(text()).toBeVisible();
   const original=await text().inputValue();
   const source=original+'\n// validação sintética do Preview de usabilidade';
   await text().fill(source);
   await page.getByRole('button',{name:'Usar Monaco',exact:true}).click();
   await expect(page.locator('.monaco-editor')).toBeVisible();
   await page.locator('.monaco-editor').click();await page.keyboard.press('Control+End');
   await page.keyboard.type('\n// teclado real');
   await page.getByRole('button',{name:'Usar editor de texto',exact:true}).click();
   await expect(text()).toHaveValue(source+'\n// teclado real');
   await expect(page.locator('.standard-sync')).toHaveAttribute('data-state','pending');
   await page.getByRole('button',{name:'Salvar rascunho',exact:true}).click();
   await expect(page.locator('.standard-sync')).toHaveAttribute('data-state','saved');
   await page.reload();await expect(text()).toHaveValue(source+'\n// teclado real');
   await nav('Início');await page.getByRole('link',{name:/Continuar rascunho/}).click();
   await expect(text()).toHaveValue(source+'\n// teclado real');
   await page.setViewportSize({width:390,height:900});
   await page.getByRole('button',{name:'Editor',exact:true}).click();
   await text().fill(original+'\n// temporário não salvo');
   await page.getByRole('button',{name:'Enunciado',exact:true}).click();
   await page.getByRole('button',{name:'Editor',exact:true}).click();
   await expect(text()).toHaveValue(original+'\n// temporário não salvo');
   await text().fill(original);await page.getByRole('button',{name:'Salvar rascunho',exact:true}).click();
   await expect(page.locator('.standard-sync')).toHaveAttribute('data-state','saved');
   await page.setViewportSize({width:1440,height:1000});
   checks.push('Monaco real, pending/saved, save/refresh/retomada da home, navegação mobile preserva pendência; texto sintético anterior restaurado');
   stage='offline-draft';
   await nav('Desafios');await page.locator('.standard-list a').first().click();
   const solution=()=>page.getByRole('textbox',{name:'Código da solução',exact:true});
   await expect(solution()).toBeVisible();
   const previous=await solution().inputValue(),pending=previous+'\n// texto temporário offline';
   await solution().fill(pending);await context.setOffline(true);
   await page.getByRole('button',{name:'Salvar rascunho',exact:true}).click();
   await expect(page.getByRole('alert')).toContainText(/conexão|conectar/);
   await expect(solution()).toHaveValue(pending);
   await context.setOffline(false);
   page.once('dialog',dialog=>dialog.accept());
   await page.getByRole('button',{name:'Recarregar rascunho da conta',exact:true}).click();
   await expect(solution()).toHaveValue(previous);
   checks.push('Save com rede offline falha conservando texto; recarga confirmada restaura o rascunho real sem escrita');
  }
  await context.close();console.log('PASS connected inspection '+role);
 }
 assert.deepEqual(errors,[]);
 const report={result:'PASS',mode:'Contas reais de desenvolvimento; Preview protegido, contas reais; save Standard sintético e restaurado, Education somente leitura; falhas de transporte deliberadas sem respostas fabricadas',checks,errors};
 await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
} catch(error) {const report={result:'FAIL',stage,checks,error:sanitize(error.message),errors};await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));process.exitCode=1;}
finally{await browser.close();}
