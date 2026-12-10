import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const origin='https://dev-league-5l5zs5kmd-otavio-moury-s-projects.vercel.app';
assert.ok(process.env.VERCEL_OIDC_TOKEN);
const headers={'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN};
const unauthenticated=await fetch(origin+'/home',{redirect:'manual'});assert.ok([302,401].includes(unauthenticated.status));
const html=await fetch(origin+'/home',{headers,redirect:'error'});assert.equal(html.status,200);const text=await html.text(),local=await readFile('apps/web-vite/dist/index.html','utf8');
const assets=[...local.matchAll(/(?:src|href)="(\/assets\/[^" ]+\.(?:js|css))"/g)].map(m=>m[1]);assert.equal(assets.length,2);const verified=[];
for(const path of assets){assert.ok(text.includes(path));const r=await fetch(origin+path,{headers,redirect:'error'});assert.equal(r.status,200);const actual=Buffer.from(await r.arrayBuffer()),expected=await readFile('apps/web-vite/dist'+path);const hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(actual),hash(expected));verified.push({path,sha256:hash(actual)});}
for(const path of ['/api/v1/health','/api/v1/health/ready']){const r=await fetch(origin+path,{headers,redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(r.status,200);}
const report={result:'PASS',origin,applicationCommit:'c1f960da321c9b567f0e5f1d0dfe85a00a9e231d',unauthenticatedStatus:unauthenticated.status,assets:verified,health:200,readiness:200};await mkdir('output/playwright/pillars/preview',{recursive:true});await writeFile('output/playwright/pillars/preview/artifact.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
