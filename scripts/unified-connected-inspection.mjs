// Read-only inspection of existing authorized synthetic development accounts.
import assert from 'node:assert/strict';
import { chromium, expect as baseExpect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const expect=baseExpect.configure({timeout:30000});
process.loadEnvFile(process.env.HOSTED_ACCOUNTS_FILE || '.env');
const sanitize=value=>Object.entries(process.env).filter(([key])=>key.startsWith('TEST_')).reduce((text,[,value])=>value?text.split(value).join('[redacted]'):text,String(value));
const origin='http://localhost:5173',root='output/playwright/unified/connected-inspection';
await mkdir(root,{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome'});
const checks=[],errors=[];
async function api(page,path) {
 return page.evaluate(async path=>{
  const session=Object.keys(localStorage).filter(key=>key.startsWith('sb-')&&key.endsWith('-auth-token')).map(key=>JSON.parse(localStorage.getItem(key))).find(value=>value?.access_token);
  const response=await fetch('/api/v1'+path,{signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+session.access_token}});
  if(!response.ok) throw Error('Read-only inspection API status '+response.status);
  return response.json();
 },path);
}
let stage='login';
try {
 for(const role of ['TEACHER','STUDENT']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
  page.on('pageerror',()=>errors.push('Application JavaScript error'));
  await page.goto(origin+'/home');
  await page.getByLabel('E-mail',{exact:true}).fill(process.env[`TEST_${role}_EMAIL`]);
  await page.getByLabel('Senha',{exact:true}).fill(process.env[`TEST_${role}_PASSWORD`]);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Sua prática'})).toBeVisible({timeout:60000});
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
  const nav=async name=>{
   if(name==='Education'||name==='Standard') return page.getByRole('navigation',{name:'Trocar produto',exact:true}).getByRole('link',{name,exact:true}).click();
   if(await page.locator('.product-education').count()) await nav('Standard');
   return page.getByRole('navigation',{name:'Navegação principal',exact:true}).getByRole('link',{name:name==='Prática'?'Desafios':name,exact:true}).click();
  };
  await nav('Prática'); await nav('Education');
  await expect(page).toHaveURL(new RegExp('activity='+assignment.assignmentId));
  await expect(page.getByRole('heading',{name:role==='TEACHER'?'Entregas e feedback':assignment.title,exact:true})).toBeVisible();
  if(role==='TEACHER') await expect(page.locator('.review-selected').getByText('Feedback publicado',{exact:true})).toBeVisible();
  else await expect(page.locator('.student-work .feedback')).toBeVisible();
  checks.push(role+': troca entre áreas conserva turma, atividade e seção');
  if(role==='STUDENT') {
   stage='partial-home-error';
   await page.route('**/api/v1/me/practice/drafts?*',route=>route.abort('failed'));
   await nav('Início');
   await expect(page.locator('.standard-recovery').getByRole('alert')).toBeVisible();
   await expect(page.locator('.standard-next .button')).toBeVisible();
   await page.unroute('**/api/v1/me/practice/drafts?*');
   await page.getByRole('button',{name:'Atualizar rascunhos',exact:true}).click();
   await expect(page.locator('.standard-recovery')).toHaveCount(0);
   checks.push('Falha real de transporte de rascunhos conserva catálogo/hub; retry recupera metadados reais sem misturar Education');
   stage='offline-draft';
   await nav('Prática');await page.locator('.standard-list a').first().click();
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
 const report={result:'PASS',mode:'Contas reais de desenvolvimento; somente leituras e falhas de transporte deliberadas, sem respostas fabricadas',checks,errors};
 await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
} catch(error) {const report={result:'FAIL',stage,checks,error:sanitize(error.message),errors};await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));process.exitCode=1;}
finally{await browser.close();}
