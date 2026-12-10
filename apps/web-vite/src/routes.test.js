import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeDestination,isWorkspace,loginHref,standardDestination} from './routes.js';
test('PI-SEC-001 login preserves valid deep-link context and rejects external, auth-loop and demonstration redirects',()=>{
 const destination='/education?organization=abc&classroom=def&activity=123&educationView=reviews';
 assert.equal(safeDestination(destination),destination);
 assert.equal(safeDestination('/practice/soma?language=javascript'),'/practice/soma?language=javascript');
 for(const value of ['https://evil.invalid','//evil.invalid','/\\evil.invalid','/login?next=/home','/practice?mode=preview','/practice/%2f%2fevil','/home\n','/home/../../login']) assert.equal(safeDestination(value),'/home');
 assert.equal(new URL(loginHref(destination),'https://devleague.invalid').searchParams.get('next'),destination);
 assert.equal(isWorkspace('/pratica'),false);assert.equal(isWorkspace('/practice/soma'),true);
});

test('Standard pillar and own-profile links survive authentication; demonstrations remain explicit', () => {
 for(const path of ['/home','/arena','/community','/profile']) { assert.equal(isWorkspace(path),true); assert.equal(safeDestination(path),path); assert.equal(safeDestination(path+'?mode=preview'),'/home'); }
 assert.equal(safeDestination('/community?next=https://example.invalid'),'/community?next=https://example.invalid');
 assert.equal(isWorkspace('/pratica'),false);
});

test('Saved home Library deep links keep filters, demonstration mode and language context', () => {
 assert.equal(standardDestination('/home','?topic=Strings&draft=with'),'/practice?topic=Strings&draft=with');
 assert.equal(standardDestination('/home','?mode=preview'),'/home?mode=preview');
 assert.equal(standardDestination('/home','?mode=preview&query=arrays'),'/practice?mode=preview&query=arrays');
 assert.equal(safeDestination('/home?difficulty=F%C3%A1cil'),'/practice?difficulty=F%C3%A1cil');
 assert.equal(standardDestination('/practice/id','?language=python'),'/practice/id?language=python');
});
