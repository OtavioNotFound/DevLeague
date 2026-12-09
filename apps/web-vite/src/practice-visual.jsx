import React from 'react';

export function topicStyle(challenge) {
  const topic = challenge.topics?.find(item => /string|array|matem|math/i.test(item)) || challenge.topics?.[0] || 'Lógica';
  const key = topic.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  return { topic, kind: /string/.test(key) ? 'strings' : /array|laco/.test(key) ? 'arrays' : /mat|math/.test(key) ? 'math' : 'logic' };
}
export function TopicGraphic({ kind }) {
  return <svg className="topic-graphic" viewBox="0 0 240 120" fill="none" aria-hidden="true">
    {kind === 'arrays' ? <>
      <path d="M24 32H14v56h10M216 32h10v56h-10" stroke="currentColor" strokeWidth="3"/>
      {[35,80,125,170].map((x,i)=><g key={x}><rect x={x} y="38" width="34" height="42" rx="6" fill="currentColor" fillOpacity={i===1?'.22':'.07'} stroke="currentColor" strokeWidth="1.5"/><path d={`M${x+10} 92h14`} stroke="currentColor" strokeOpacity=".5"/></g>)}
      <path d="M98 20v10m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="2"/>
    </> : kind === 'strings' ? <>
      <path d="m28 38-8 12h12V38m180 0-8 12h12V38" stroke="currentColor" strokeWidth="2"/>
      {[50,95,140].map((x,i)=><g key={x}><rect x={x} y="30" width="38" height="55" rx="6" stroke="currentColor" fill="currentColor" fillOpacity={i===0?'.2':'.06'}/><path d={`M${x+10} 58h18m-18 8h12`} stroke="currentColor" strokeWidth="2"/></g>)}
      <path d="M50 101h128" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5"/>
    </> : kind === 'math' ? <>
      <circle cx="46" cy="40" r="19" stroke="currentColor" strokeWidth="2"/><circle cx="46" cy="91" r="14" stroke="currentColor"/>
      <path d="M46 32v16m-8-8h16M65 40h24l24 20m-53 31h29l24-31m-7 0h38m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="2"/>
      <rect x="160" y="33" width="52" height="54" rx="10" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity=".1"/><path d="M176 54h20m-20 12h20" stroke="currentColor" strokeWidth="3"/>
    </> : <>
      <rect x="22" y="42" width="56" height="36" rx="8" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity=".1"/><path d="m39 52-8 8 8 8m22-16 8 8-8 8m-9-20-5 24M78 60h34m0 0 25-32h34m-59 32 25 32h34" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      <circle cx="189" cy="28" r="14" stroke="currentColor" fill="currentColor" fillOpacity=".2"/><circle cx="189" cy="92" r="14" stroke="currentColor"/>
    </>}
  </svg>;
}
export function ChallengePreview({ challenge, hero = false }) {
  const { topic, kind } = topicStyle(challenge);
  const example = challenge.examples?.[0];
  return <div className={'challenge-preview' + (hero ? ' challenge-preview--hero' : '')} data-topic={kind}>
    <TopicGraphic kind={kind}/>
    {example ? <div className="challenge-example"><span>Exemplo do enunciado</span><code>{example[0]}</code><span className="challenge-example-result">→ <code>{example[1]}</code></span></div> : <span className="challenge-preview-topic">{topic}</span>}
  </div>;
}

export const languageName = value => ({ javascript:'JavaScript',typescript:'TypeScript',python:'Python',cpp:'C++',lua:'Lua' }[value] || value);
