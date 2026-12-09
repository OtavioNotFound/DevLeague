import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeDestination,isWorkspace,loginHref} from './routes.js';
test('PI-SEC-001 login preserves valid deep-link context and rejects external, auth-loop and demonstration redirects',()=>{
 const destination='/education?organization=abc&classroom=def&activity=123&educationView=reviews';
 assert.equal(safeDestination(destination),destination);
 assert.equal(safeDestination('/practice/soma?language=javascript'),'/practice/soma?language=javascript');
 for(const value of ['https://evil.invalid','//evil.invalid','/\\evil.invalid','/login?next=/home','/practice?mode=preview','/practice/%2f%2fevil','/home\n','/home/../../login']) assert.equal(safeDestination(value),'/home');
 assert.equal(new URL(loginHref(destination),'https://devleague.invalid').searchParams.get('next'),destination);
 assert.equal(isWorkspace('/pratica'),false);assert.equal(isWorkspace('/practice/soma'),true);
});
