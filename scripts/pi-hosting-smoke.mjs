import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { startFixture } from './pi-local-fixture.mjs';
const fixture = await startFixture();
const req = createRequire(new URL('../apps/api/package.json', import.meta.url));
const { NestFactory } = await import(req.resolve('@nestjs/core'));
const { PilotHttpModule } = await import('../apps/api/dist/hosting/pilot-http.module.js');
const { ApiExceptionFilter } = await import('../apps/api/dist/http/api-exception.filter.js');
const saved = Object.fromEntries(['NODE_ENV','VERCEL','VERCEL_ENV','DEVLEAGUE_HOSTED_PILOT'].map((k) => [k,process.env[k]]));
Object.assign(process.env,{NODE_ENV:'production',VERCEL:'1',VERCEL_ENV:'preview',DEVLEAGUE_HOSTED_PILOT:'true'});
const app = await NestFactory.create(PilotHttpModule,{logger:false});
let checks=0;
try {
 app.setGlobalPrefix('api/v1'); app.useGlobalFilters(new ApiExceptionFilter());
 await app.listen(0,'127.0.0.1');
 async function request(path,who,status=200,method='GET',body){
  const response=await fetch(await app.getUrl()+path,{method,headers:{...(who?{Authorization:`Bearer ${await fixture.sign(who)}`}:{}) ,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  assert.equal(response.status,status,path);checks++;return response.json();
 }
 await request('/api/v1/health'); await request('/api/v1/health/ready');
 await request('/api/v1/me',null,401);await request('/api/v1/education/workspace',null,401);
 const workspace=await request('/api/v1/education/workspace','teacher');assert.equal(workspace.memberships[0].role,'TEACHER');
 const base=`/api/v1/education/organizations/${fixture.organizationId}/classrooms`;
 const classroom=await request(base,'teacher',201,'POST',{name:'Hosting synthetic classroom'});
 await request(`${base}/${classroom.classroomId}`,'teacher');
 await request(`${base}/${classroom.classroomId}`,'otherTeacher',404);
 await request('/api/v1/talent/workspace','teacher');
 await request('/api/v1/matchmaking/entry','teacher',404);
 await request('/socket.io','teacher',404);
 console.log(JSON.stringify({status:'PASS',checks,verification:'New HTTP-only module, production runtime with authorized preview gate; synthetic issuer and disposable local PostgreSQL; no remote writes'}));
} finally {
 await app.close(); await fixture.close();
 for(const[k,v]of Object.entries(saved))if(v===undefined)delete process.env[k];else process.env[k]=v;
}
