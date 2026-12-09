import {test} from 'node:test';import assert from 'node:assert/strict';import {authStorage} from './auth-storage.js';
const store=()=>{const map=new Map();return {getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};
test('PI-SEC-001 migrate previous tab auth once without reviving it after logout or moving drafts',()=>{
 const localStorage=store(),sessionStorage=store();sessionStorage.setItem('auth','old');sessionStorage.setItem('draft','source');
 assert.equal(authStorage({localStorage,sessionStorage},'auth').temporary,false);assert.equal(localStorage.getItem('auth'),'old');assert.equal(sessionStorage.getItem('auth'),null);assert.equal(sessionStorage.getItem('draft'),'source');
 localStorage.removeItem('auth');authStorage({localStorage,sessionStorage},'auth');assert.equal(localStorage.getItem('auth'),null);
});
test('PI-SEC-001 newer durable account is never replaced by a legacy tab account',()=>{
 const localStorage=store(),sessionStorage=store();localStorage.setItem('auth','new');sessionStorage.setItem('auth','old');authStorage({localStorage,sessionStorage},'auth');assert.equal(localStorage.getItem('auth'),'new');assert.equal(sessionStorage.getItem('auth'),null);
});
test('PI-SEC-001 unavailable durable storage retains a tab-only fallback',()=>{
 const sessionStorage=store();const result=authStorage({get localStorage(){throw Error('blocked');},sessionStorage},'auth');assert.equal(result.temporary,true);assert.equal(result.storage,sessionStorage);
});
