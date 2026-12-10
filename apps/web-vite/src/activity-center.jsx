import React from 'react';
import { languageName } from './practice-visual.jsx';
import { activityCatalog, activityProblemHref, activityRecentDraft, activityDemoHref } from './activity-center.js';
import practiceArt from './assets/activity-center/art-practice.svg';
import arenaArt from './assets/activity-center/art-arena.svg';
import communityArt from './assets/activity-center/art-community.svg';

function Chevron() {
  return <svg className="activity-chevron" aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function DraftIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M6 3h8l4 4v14H6zM13 3v5h5M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>;
}

function challengeSymbol(challenge) {
  const topic = (challenge.topics || []).join(' ');
  if (/condicion/i.test(topic)) return { text: 'if', tone: 'gold' };
  if (/array|laços/i.test(topic)) return { text: '[]', tone: 'green' };
  if (/string/i.test(topic)) return { text: 'Aa', tone: 'blue' };
  return { text: '{}', tone: 'rose' };
}

export function ActivityCenter({ collection = [], repository, navigate, href, loading = false, catalogError = '', retryCatalog }) {
  const catalog = activityCatalog({ collection, loading, error: catalogError });
  const draft = activityRecentDraft(repository, collection);
  const link = path => ({ href: href(path), onClick: navigate });
  const draftHref = draft ? activityProblemHref(draft.challenge, draft.language || draft.challenge.language) : '/practice?draft=with';
  return <div className="activity-center">
    <header className="activity-center-heading">
      <h1>Central de atividades</h1>
      <p>Pratique, explore a Arena e troque ideias sobre código.</p>
    </header>
    <div className="activity-center-grid">
      <section className="home-activity-card home-practice-card" aria-labelledby="home-practice-title">
        <div className="home-card-copy">
          <p className="home-activity-label">Prática</p>
          <h2 id="home-practice-title">Escolha seu desafio.</h2>
          <p className="home-card-description">Escolha um problema e desenvolva sua solução.</p>
        </div>
        <img className="home-card-art" src={practiceArt} alt="" aria-hidden="true" width="320" height="260"/>
        <div className="home-card-actions">
          <a className="activity-button activity-button-primary" {...link('/practice')}>Escolher desafio <Chevron/></a>
          <a className="home-collections-link" {...link('/collections')}>Coleções</a>
        </div>
      </section>

      <section className="home-activity-card home-arena-card" aria-labelledby="home-arena-title">
        <div className="home-card-copy">
          <p className="home-activity-label">Arena</p>
          <h2 id="home-arena-title">X1 de programação.</h2>
          <p className="home-card-description">Explore o formato de um duelo de código.</p>
        </div>
        <img className="home-card-art" src={arenaArt} alt="" aria-hidden="true" width="250" height="260"/>
        <div className="home-card-actions home-demo-action">
          <a className="activity-button activity-button-neutral" {...link(activityDemoHref('arena'))} aria-describedby="home-arena-availability">Experimentar X1 <Chevron/></a>
          <p id="home-arena-availability">Demonstração · Sem partida online</p>
        </div>
      </section>

      <section className="home-challenges" aria-labelledby="home-challenges-title" data-catalog-state={catalog.status}>
        <div className="activity-section-heading"><h2 id="home-challenges-title">Desafios para começar</h2><a {...link('/practice')}>Ver biblioteca</a></div>
        {catalog.status === 'ready' ? <>
          <ul className="home-challenge-list">{catalog.challenges.map(challenge => {
            const symbol = challengeSymbol(challenge);
            const languages = challenge.languages || (challenge.language ? [challenge.language] : []);
            return <li key={challenge.id}><a {...link(activityProblemHref(challenge))}>
              <span className="home-challenge-symbol" data-tone={symbol.tone} aria-hidden="true">{symbol.text}</span>
              <span className="home-challenge-copy"><strong>{challenge.title}</strong><span>{(challenge.topics || []).slice(0, 2).join(' / ')}{languages.length === 1 ? ` · ${languageName(languages[0])}` : ''}</span></span>
              <span className="home-challenge-difficulty" data-level={challenge.difficulty}>{challenge.difficulty}</span><Chevron/>
            </a></li>;
          })}</ul>
          {catalog.themes.length > 0 && <nav className="home-theme-links" aria-label="Desafios por tema"><span>Por tema:</span>{catalog.themes.map(({ topic, href: target }) => <a key={topic} {...link(target)}>{topic}</a>)}</nav>}
        </> : <div className="home-catalog-state">
          {catalog.status === 'loading' ? <p className="overview-resume-status" role="status">Carregando os desafios publicados…</p> : catalog.status === 'error' ? <><p role="alert">Não foi possível carregar os desafios.</p><p>Confira a conexão e tente novamente.</p><button className="activity-button activity-button-neutral" onClick={retryCatalog}>Tentar novamente</button></> : <><p>Nenhum desafio publicado neste ambiente.</p><a className="activity-button activity-button-neutral" {...link('/practice')}>Abrir Biblioteca <Chevron/></a></>}
        </div>}
      </section>

      <section className="home-community" aria-labelledby="home-community-title">
        <div className="activity-section-heading"><h2 id="home-community-title">Comunidade</h2><a {...link('/community')}>Conhecer</a></div>
        <div className="home-community-panel">
          <div className="home-community-intro"><div><p>Demonstração local</p><h3>Perguntas e respostas</h3></div><img src={communityArt} alt="" aria-hidden="true" width="152" height="90"/></div>
          <div className="home-community-body"><p>Monte uma pergunta, responda e destaque uma resposta útil.</p><a className="activity-button activity-button-community" {...link(activityDemoHref('community'))} aria-describedby="home-community-availability">Experimentar comunidade <Chevron/></a><p id="home-community-availability">Conversas entre contas reais indisponíveis.</p></div>
        </div>
      </section>

      <section className="home-recent-work" aria-label="Meus rascunhos">
        <span className="home-draft-symbol"><DraftIcon/></span>
        <div className="home-recent-copy">
          <h2>{draft ? draft.challenge.title : 'Meus rascunhos'}</h2>
          {loading ? <p role="status">Consultando seus rascunhos…</p> : repository?.error ? <p role="alert">Não foi possível consultar seus rascunhos.</p> : draft ? <p>{languageName(draft.language || draft.challenge.language)} · {draft.dirty ? 'Alterações não salvas' : 'Salvo em '}{draft.savedAt && <>{draft.dirty ? ' · último salvamento ' : ''}<time dateTime={draft.savedAt}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(draft.savedAt))}</time></>}</p> : <p>Retome seus desafios salvos.</p>}
        </div>
        {repository?.error ? <button className="activity-text-action" onClick={repository.retry}>Atualizar rascunhos</button> : <a className="activity-text-action" {...link(draftHref)}>{draft ? 'Retomar desafio' : 'Ver rascunhos'}<Chevron/></a>}
      </section>
    </div>
  </div>;
}
