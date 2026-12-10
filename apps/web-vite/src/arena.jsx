import React, { useState } from 'react';
import { CodeEditor } from './code-editor.jsx';
import { PracticeLink } from './standard.jsx';
import { useUnsavedWork } from './use-unsaved-work.js';
import { arenaProblem, nextArenaPhase, arenaPresentation } from './arena-demo.js';
import arenaArt from './assets/activity-center/art-arena.svg';

function Participants({ phase, compact = false }) {
  const { opponentReady } = arenaPresentation(phase);
  return <div className={compact ? 'duel-participants duel-participants--compact' : 'duel-participants'}>
    <div className="duel-player duel-player--you">
      <span className="duel-player-mark" aria-hidden="true">{'</>'}</span>
      <div><p className="duel-player-label">Seu lado</p><h3>Você <span>· demonstração</span></h3><p className="duel-readiness"><span aria-hidden="true"/>Pronto para experimentar</p></div>
    </div>
    <div className="duel-versus" aria-label="versus"><span aria-hidden="true">VS</span>{!compact && <img src={arenaArt} width="250" height="260" alt="" aria-hidden="true"/>}</div>
    <div className="duel-player duel-player--opponent" data-ready={opponentReady}>
      <span className="duel-player-mark" aria-hidden="true">{'{ }'}</span>
      <div><p className="duel-player-label">Simulação</p><h3>Oponente simulado</h3><p className="duel-readiness"><span aria-hidden="true"/>{opponentReady ? 'Confirmação simulada' : 'Aguardando simulação'}</p></div>
    </div>
  </div>;
}

export function Arena({ navigate, preview }) {
  if (preview) return <ArenaDemo navigate={navigate}/>;
  return <section className="standard-pillar-page standard-availability">
    <header className="library-heading"><h1>Arena</h1><p>Um mesmo problema. Duas formas de chegar à solução.</p></header>
    <div className="availability-panel"><div><p className="presentation-eyebrow">Duelo de código</p><h2>Conheça o formato do X1.</h2><p>Prepare seu lado e explore o espaço de um desafio de programação.</p><p className="pillar-availability">Partidas online indisponíveis neste piloto</p><PracticeLink primary href="/arena?mode=preview" navigate={navigate}>Abrir demonstração da Arena</PracticeLink></div><img src={arenaArt} width="250" height="260" alt="" aria-hidden="true"/></div>
    <p className="pillar-boundary">A demonstração usa um oponente simulado. Nenhum código é executado, nenhum vencedor é definido e não há mudança de rating.</p>
  </section>;
}

function ArenaDemo({ navigate }) {
  const [phase, setPhase] = useState('lobby');
  const [code, setCode] = useState(arenaProblem.starter);
  const [desktopEditor] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  const dirty = code !== arenaProblem.starter;
  useUnsavedWork(dirty, 'Seu texto da Arena demonstrativa não foi guardado. Sair e descartá-lo?');
  const advance = action => setPhase(value => nextArenaPhase(value, action));
  const { stage } = arenaPresentation(phase);
  return <section className="arena-demo-page" data-phase={phase}>
    <header className="presentation-heading"><div><p className="presentation-eyebrow">Arena · X1 de programação</p><h1>{phase === 'arena' ? 'Dentro do desafio' : phase === 'finished' ? 'Duelo em demonstração' : 'Prepare o duelo.'}</h1></div><ol className="arena-step-list" aria-label="Etapas da demonstração">{['Preparação', 'Desafio', 'Encerramento'].map(item => <li key={item} aria-current={item === stage ? 'step' : undefined}>{item}</li>)}</ol></header>
    <p className="simulation-notice">Demonstração local · Oponente simulado. Sem partida online, execução de código ou resultado competitivo.</p>
    {(phase === 'lobby' || phase === 'ready') ? <div className="arena-lobby arena-preparation">
      <div className="arena-stage-intro"><h2>Seu próximo desafio começa aqui.</h2><p>Dois lados, o mesmo problema. Explore o formato no seu ritmo.</p></div>
      <Participants phase={phase}/>
      <div className="arena-stage-action"><p aria-live="polite">{phase === 'ready' ? 'Confirmação simulada. O desafio está disponível.' : 'Avance manualmente para simular a confirmação do outro lado.'}</p>{phase === 'lobby' ? <button className="button primary" onClick={() => advance('ready')}>Simular confirmação do oponente</button> : <button className="button primary" onClick={() => advance('enter')}>Entrar no desafio demonstrativo</button>}</div>
    </div> : phase === 'arena' ? <>
      <div className="arena-demo-toolbar"><Participants phase={phase} compact/><button className="button secondary" onClick={() => advance('finish')}>Simular encerramento</button></div>
      <div className="arena-demo-workspace">
        <article className="arena-problem"><p className="presentation-eyebrow">Problema da demonstração</p><h2>{arenaProblem.title}</h2><p>{arenaProblem.statement}</p><h3>Exemplo</h3><div className="arena-example"><div><h4>Entrada</h4><pre>{arenaProblem.input}</pre></div><div><h4>Saída esperada</h4><pre>{arenaProblem.expectedOutput}</pre></div></div><p className="arena-problem-note">O exemplo faz parte do enunciado. Seu código não será executado ou avaliado.</p></article>
        <section className="arena-editor" aria-label="Editor da Arena demonstrativa"><div className="arena-editor-heading"><h2>Seu código</h2><span>JavaScript · demonstração</span></div><CodeEditor value={code} onChange={setCode} language="javascript" defaultEnhanced={desktopEditor} description="Texto apenas desta sessão. Não será executado nem enviado. Tab sai do editor."/></section>
      </div>
    </> : <section className="arena-demo-finished arena-completion">
      <span className="arena-completion-symbol" aria-hidden="true">{'</>'}</span><p className="presentation-eyebrow">Preparação → desafio → encerramento</p><h2>Demonstração encerrada</h2><p>Você conheceu o formato do duelo. Nenhuma solução foi avaliada e nenhum vencedor foi definido.</p>
      {dirty && <details><summary>Ver o texto desta sessão</summary><pre>{code}</pre></details>}
      <div className="arena-completion-actions"><button className="button primary" onClick={() => { if (!dirty || window.confirm('Reiniciar a demonstração e apagar o texto desta sessão?')) { setCode(arenaProblem.starter); setPhase('lobby'); } }}>Reiniciar demonstração da Arena</button><PracticeLink href="/home" navigate={navigate}>Voltar ao Início</PracticeLink></div>
    </section>}
  </section>;
}
