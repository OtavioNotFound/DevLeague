import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const origin='https://dev-league-mhs3kss7w-otavio-moury-s-projects.vercel.app';
assert.ok(process.env.VERCEL_OIDC_TOKEN);
const headers={'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN};
const response=await fetch(origin+'/practice',{redirect:'manual'});
assert.ok([302,401].includes(response.status));
const html=await fetch(origin+'/collections',{headers,redirect:'error'});assert.equal(html.status,200);
const text=await html.text(),local=await readFile('apps/web-vite/dist/index.html','utf8');
const assets=[...local.matchAll(/(?:src|href)="(\/assets\/[^" ]+\.(?:js|css))"/g)].map(match=>match[1]);
assert.equal(assets.length,2);
const verified=[];
for(const path of assets){assert.ok(text.includes(path));const remote=await fetch(origin+path,{headers,redirect:'error'});assert.equal(remote.status,200);const actual=Buffer.from(await remote.arrayBuffer());const expected=await readFile('apps/web-vite/dist'+path);const sha=b=>createHash('sha256').update(b).digest('hex');assert.equal(sha(actual),sha(expected));verified.push({path,sha256:sha(actual)});}
for(const path of ['/api/v1/health','/api/v1/health/ready']){const r=await fetch(origin+path,{headers,redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(r.status,200);}
const report={result:'PASS',origin,applicationCommit:'13251184c1c0b694eb258ecaec4a863db72db931',unauthenticatedStatus:response.status,assets:verified,health:200,readiness:200};await mkdir('output/playwright/library-preview',{recursive:true});await writeFile('output/playwright/library-preview/artifact.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
