import React from 'react';
import { statementBlocks } from './problem-statement.js';
function Inline({ text }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part,index)=>part.startsWith('`')&&part.endsWith('`')?<code key={index}>{part.slice(1,-1)}</code>:part.startsWith('**')&&part.endsWith('**')?<strong key={index}>{part.slice(2,-2)}</strong>:part);
}
export function ProblemStatement({ source }) {
  return <div className="standard-problem-text">{statementBlocks(source).map((block,index)=>block.type==='heading'?<h3 key={index}><Inline text={block.text}/></h3>:block.type==='code'?<pre key={index}><code>{block.text}</code></pre>:block.type==='list'?<ul key={index}>{block.items.map((item,i)=><li key={i}><Inline text={item}/></li>)}</ul>:<p key={index}><Inline text={block.text}/></p>)}</div>;
}
