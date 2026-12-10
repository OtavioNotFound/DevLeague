import React, { useState } from 'react';
import { CodeEditor } from './code-editor.jsx';
import { PracticeLink } from './standard.jsx';
import { useUnsavedWork } from './use-unsaved-work.js';
import { arenaProblem, nextArenaPhase } from './arena-demo.js';

export function Arena({ navigate, preview }) {
  return preview ? <ArenaDemo/> : <section className="standard-pillar-page">
    <header className="library-heading"><h1>Arena</h1><p>Um mesmo problema. Duas formas de chegar à solução.</p></header>
    <div className="pillar-introduction"><span className="pillar-symbol" aria-hidden="true">{'><'}</span><div><h2>X1 de programação</h2><p>Conheça a preparação da partida e o espaço em que cada participante trabalha no mesmo desafio.</p><p className="pillar-availability">Partidas online indisponíveis neste piloto</p><PracticeLink primary href="/arena?mode=preview" navigate={navigate}>Abrir demonstração da Arena</PracticeLink></div></div>
    <p className="pillar-boundary">A demonstração é local e usa um oponente simulado. Não há busca por jogadores, avaliação de código ou mudança de rating.</p>
    <details className="pillar-details"><summary>Disponibilidade da competição</summary><p>O serviço deste piloto oferece prática e turmas, mas não disponibiliza partidas online. A avaliação competitiva e o ranqueado continuam bloqueados. A demonstração mostra o formato sem habilitar esses recursos.</p></details>
  </section>;
}
function ArenaDemo() {
  const [phase, setPhase] = useState('lobby'), [code, setCode] = useState(arenaProblem.starter);
  const dirty = code !== arenaProblem.starter;
  useUnsavedWork(dirty, 'Seu texto da Arena demonstrativa não foi guardado. Sair e descartá-lo?');
  const advance = action => setPhase(value => nextArenaPhase(value, action));
  return <section className="arena-demo-page">
    <header className="library-heading"><h1>Arena demonstrativa</h1><p>Simulação local de preparação, desafio e encerramento.</p></header>
    <p className="pillar-demo-notice">O oponente é simulado. Nenhum código é executado ou enviado. Esta demonstração não registra resultados competitivos.</p>
    {(phase === 'lobby' || phase === 'ready') ? <div className="arena-lobby"><h2>Preparação do X1</h2><p>Antes do desafio, os dois participantes confirmam que estão prontos.</p><ul className="arena-participants"><li><strong>Seu lado da demonstração</strong><span>Pronto para experimentar</span></li><li><strong>Oponente simulado</strong><span>{phase === 'ready' ? 'Confirmação simulada' : 'Aguardando simulação'}</span></li></ul>{phase === 'lobby' ? <button className="button secondary" onClick={() => advance('ready')}>Simular confirmação do oponente</button> : <button className="button primary" onClick={() => advance('enter')}>Entrar no desafio demonstrativo</button>}</div> : phase === 'arena' ? <>
      <div className="arena-demo-toolbar"><strong>Desafio em demonstração</strong><button className="button secondary" onClick={() => advance('finish')}>Simular encerramento</button></div>
      <div className="arena-demo-workspace"><article><h2>{arenaProblem.title}</h2><p>{arenaProblem.statement}</p><h3>Exemplo do problema</h3><pre>{arenaProblem.example}</pre></article><section aria-label="Editor da Arena demonstrativa"><CodeEditor value={code} onChange={setCode} language="javascript" description="Texto apenas desta sessão demonstrativa. Não será executado ou enviado. Tab sai do editor."/></section></div>
    </> : <section className="arena-demo-finished"><h2>Demonstração encerrada</h2><p>Você percorreu a preparação e o desafio. Nenhuma solução foi avaliada e nenhum vencedor foi definido.</p>{dirty && <details><summary>Ver o texto desta sessão</summary><pre>{code}</pre></details>}<button className="button secondary" onClick={() => { if (!dirty || window.confirm('Reiniciar a demonstração e apagar o texto desta sessão?')) { setCode(arenaProblem.starter); setPhase('lobby'); } }}>Reiniciar demonstração da Arena</button></section>}
  </section>;
}
