import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const origin=process.env.TEST_FRONTEND_ORIGIN || 'http://localhost:5173';
const root='output/playwright/unified/monaco';
await mkdir(root,{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_BROWSER_CHANNEL || 'chrome'});
const context=await browser.newContext();
const page=await context.newPage();
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const button=name=>page.getByRole('button',{name,exact:true});
const solution=()=>page.getByRole('textbox',{name:'Código da solução',exact:true});
const seed='function custoTotal(quantidade, preco) {\n  return quantidade * preco;\n}';
let iterations=0;
try {
 for(const width of [1440,390]) {
  await page.setViewportSize({width,height:1000});
  for(let attempt=0;attempt<5;attempt++) {
   await page.goto(origin+'/practice/conta-da-expedicao?mode=preview');
   if(width<1024) await button('Editor').click();
   await solution().fill(seed);
   await button('Usar Monaco').click();
   await expect(page.locator('.monaco-editor')).toBeVisible();
   await page.locator('.monaco-editor').click();
   await page.keyboard.press('Control+End');
   const suffix='\n// Digitação rápida preservada '+attempt+'\nconst exemplo = [1, 2, 3].map(valor => valor * 2);';
   await page.keyboard.type(suffix);
   await button('Usar editor de texto').click();
   await expect(solution()).toHaveValue(seed+suffix);
   await button('Salvar rascunho').click();
   await page.reload();
   if(width<1024) await button('Editor').click();
   await expect(solution()).toHaveValue(seed+suffix);
   iterations++;
  }
  await button('Usar Monaco').click();
  await expect(page.locator('.monaco-editor')).toBeVisible();
  await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:root+'/monaco-'+width+'.png',fullPage:true});
 }
 assert.deepEqual(errors,[]);
 const report={result:'PASS',iterations,widths:[1440,390],checks:['Monaco real via teclado','Digitação rápida sem atrasos artificiais','Texto exato no fallback','Save e restauração exatos após refresh'],errors};
 await writeFile(root+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
} finally {await browser.close();}
