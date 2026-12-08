import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createEducationApi,ApiError,errorMessage} from './education-api.js';
const id='11111111-1111-4111-8111-111111111111',scope={organizationId:id,classroomId:id,assignmentId:id};
test('connected API carries only the authenticated session and exact submission fields, without automatic POST replay',async()=>{
 const calls=[];const api=createEducationApi({getToken:async()=>'fixture-session',fetcher:async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify({studentId:id}),{status:201,headers:{'Content-Type':'application/json'}});}});
 await api.submit(scope,2,'<script>literal</script>');assert.equal(calls.length,1);assert.equal(calls[0].options.headers.Authorization,'Bearer fixture-session');assert.deepEqual(JSON.parse(calls[0].options.body),{version:2,body:'<script>literal</script>'});assert.equal(calls[0].options.cache,'no-store');
});
test('absent session and invalid identifiers never generate a request',async()=>{
 let calls=0;const fetcher=async()=>{calls++;};const api=createEducationApi({getToken:async()=>null,fetcher});
 await assert.rejects(api.workspace(),e=>e instanceof ApiError&&e.status===401);assert.throws(()=>api.classroom({...scope,classroomId:'../private'}));assert.equal(calls,0);
});
test('204 enrollment and structured denial preserve resource authorization semantics',async()=>{
 let status=204;const api=createEducationApi({getToken:async()=>'token',fetcher:async()=>status===204?new Response(null,{status}):new Response(JSON.stringify({error:{code:'EDUCATION_ACCESS_DENIED',requestId:'test-only'}}),{status})});
 assert.equal(await api.enroll(scope,id),null);status=404;await assert.rejects(api.classroom(scope),e=>e.status===404&&e.requestId==='test-only');
 assert.match(errorMessage(new ApiError(401,'UNAUTHORIZED')),/Entre novamente/);assert.match(errorMessage(new TypeError('offline')),/Sem conexão/);
});

test('HTML gateway responses become recoverable API errors without replaying a submission', async () => {
  for (const status of [200, 502, 503]) {
    let calls = 0;
    const api = createEducationApi({
      getToken: async () => 'fixture-session',
      fetcher: async () => {
        calls++;
        return new Response('<!DOCTYPE html><title>Gateway unavailable</title>', {
          status,
          headers: { 'Content-Type': 'text/html', 'X-Request-Id': 'gateway-test' }
        });
      }
    });
    await assert.rejects(api.submit(scope, 1, 'draft text'), error => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.code, 'INVALID_API_RESPONSE');
      assert.equal(error.status, status === 200 ? 502 : status);
      assert.equal(error.requestId, 'gateway-test');
      assert.match(errorMessage(error), /Atualize os dados/);
      assert.doesNotMatch(errorMessage(error), /DOCTYPE|SyntaxError/);
      return true;
    });
    assert.equal(calls, 1);
  }
});
