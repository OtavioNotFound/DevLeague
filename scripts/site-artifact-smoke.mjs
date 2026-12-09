import assert from 'node:assert/strict';import {writeFile,mkdir} from 'node:fs/promises';
const origin='https://dev-league-k4crlh1ja-otavio-moury-s-projects.vercel.app';assert.ok(process.env.VERCEL_OIDC_TOKEN);
const headers={'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN};
const response=await fetch(origin+'/',{headers,signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);const html=await response.text();const entry=new URL(html.match(/src="([^" ]+\.js)"/)[1],origin);assert.equal(entry.origin,origin);const bundle=await(await fetch(entry,{headers})).text();
for(const marker of ['website-hero','Navegação pública','institution-picker','Seu espaço começa aqui.','https://pfyhseakxuhbcskauuii.supabase.co'])assert.ok(bundle.includes(marker),'Missing approved artifact marker');assert.ok(!bundle.includes('sb_publishable_fixture_only'));
const anonymous=await fetch(origin+'/',{redirect:'manual'});assert.ok([302,401,403].includes(anonymous.status));
const report={result:'PASS',origin,entry:entry.pathname,approvedDevelopmentSupabase:true,newPublicAndLoginMarkers:true,unauthenticatedStatus:anonymous.status};await mkdir('output/playwright/site/preview',{recursive:true});await writeFile('output/playwright/site/preview/artifact.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
