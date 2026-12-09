import { test } from 'node:test';import assert from 'node:assert/strict';import {statementBlocks} from './problem-statement.js';
test('RF-PROBLEM-002 statement groups headings, lists and code without interpreting HTML',()=>{
 const input='# Entrada\n\nLeia `n`.\n\n- item\n- outro\n\n```js\n<script>alert(1)</script>\n```';
 const blocks=statementBlocks(input);assert.deepEqual(blocks.map(x=>x.type),['heading','paragraph','list','code']);assert.equal(blocks[3].text,'<script>alert(1)</script>');
});
test('RF-PROBLEM-002 unfinished code fences and empty statements retain readable text',()=>{assert.deepEqual(statementBlocks(''),[]);assert.deepEqual(statementBlocks('```\nconst value = 1;'),[{type:'code',text:'const value = 1;'}]);});
