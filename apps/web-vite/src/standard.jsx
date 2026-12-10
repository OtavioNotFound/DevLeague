import { languageName } from './practice-visual.jsx';
import { ProblemStatement } from './problem-statement.jsx';
import React, { useEffect, useState } from 'react';
import { CodeEditor } from './code-editor.jsx';
import { challenges, filterChallenges } from './practice-data.js';
import { buildCollections, collectionHref } from './practice-collections.js';
import { practiceDrafts } from './practice-drafts.js';
import './standard.css';
export function standardHref(href) {
  if (new URLSearchParams(location.search).get('mode') !== 'preview')
    return href;
  const url = new URL(href, location.origin);
  url.searchParams.set('mode', 'preview');
  return url.pathname + url.search;
}

export function PracticeLink({ href, navigate, children, primary = false }) {
  return (
    <a
      className={`button ${primary ? 'primary' : 'secondary'}`}
      href={standardHref(href)}
      onClick={navigate}
    >
      {children}
    </a>
  );
}
export function ChallengeList({ items, navigate, repository = practiceDrafts }) {
  return <ul className="library-rows standard-list">
    {items.map(challenge => {
      const draft = repository.read(challenge);
      const resume = Boolean(draft.savedAt || draft.dirty);
      return <li key={`${challenge.id}:${challenge.resumeLanguage || ''}`}>
        <a href={standardHref(`/practice/${challenge.id}${draft.language ? `?language=${encodeURIComponent(draft.language)}` : ''}`)} onClick={navigate}>
          <span className="library-title"><strong>{challenge.title}</strong><span className="library-topics">{challenge.topics.slice(0, 2).join(' / ')}</span></span>
          <span className="standard-difficulty" data-level={challenge.difficulty}>{challenge.difficulty}</span>
          <span className={'library-draft' + (resume ? ' has-draft' : '')}>{repository.available === false ? 'Indisponível' : draft.dirty ? 'Não salvo' : draft.savedAt ? 'Salvo' : 'Sem rascunho'}{resume && draft.language && <small>{languageName(draft.language)}</small>}</span>
          <span className="library-open">{resume ? 'Retomar' : 'Abrir'}<span aria-hidden="true">↗</span></span>
        </a>
      </li>;
    })}
  </ul>;
}
// Old personal entry points remain valid and lead straight to the library.
export function Dashboard({ navigate, repository = practiceDrafts, loading = false }) {
  return <div className="standard-overview">
    <header className="overview-heading"><div><h1>Início</h1><p>Escolha como participar do DevLeague.</p></div><PracticeLink primary href="/practice" navigate={navigate}>Abrir Biblioteca</PracticeLink></header>
    <nav className="standard-pillars" aria-label="Áreas de Standard">
      <a href={standardHref('/practice')} onClick={navigate}><span className="pillar-symbol" aria-hidden="true">{'{ }'}</span><div><h2>Praticar</h2><p>Encontre um desafio, explore temas e desenvolva sua solução.</p><small>Biblioteca e Coleções</small></div><span className="pillar-action">Explorar desafios <span aria-hidden="true">↗</span></span></a>
      <a href={standardHref('/arena')} onClick={navigate}><span className="pillar-symbol" aria-hidden="true">{'><'}</span><div><h2>Arena</h2><p>Conheça o formato do X1 e o espaço de uma partida de programação.</p><small>Demonstração disponível</small></div><span className="pillar-action">Conhecer a Arena <span aria-hidden="true">↗</span></span></a>
      <a href={standardHref('/community')} onClick={navigate}><span className="pillar-symbol" aria-hidden="true">{'{ ? }'}</span><div><h2>Comunidade</h2><p>Experimente perguntar, responder e destacar uma resposta útil.</p><small>Fluxo demonstrativo</small></div><span className="pillar-action">Conhecer a comunidade <span aria-hidden="true">↗</span></span></a>
    </nav>
    {loading ? <p className="overview-resume-status" role="status">Consultando seus rascunhos…</p> : repository.error ? <section className="standard-recovery"><p role="alert">Não foi possível consultar seus rascunhos.</p><button className="button secondary" onClick={repository.retry}>Atualizar rascunhos</button></section> : <DraftResume repository={repository} navigate={navigate}/>}
  </div>;
}

function TopicSymbol({ symbol, tone }) {
  return <span className="collection-symbol" data-tone={tone} aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={symbol}/></svg></span>;
}
export function Collections({ navigate, collection = challenges }) {
  const groups = buildCollections(collection);
  return <div className="challenge-collections">
    <header className="library-heading"><h1>Coleções</h1><p>Escolha um tema para encontrar seu próximo desafio.</p></header>
    {groups.length ? <ul className="collection-list">{groups.map(group => <li key={group.topic}>
      <a href={standardHref(collectionHref(group.topic))} onClick={navigate}>
        <TopicSymbol symbol={group.symbol} tone={group.tone}/>
        <div className="collection-body"><h2>{group.topic}</h2><p>{group.description}</p><span>{group.count} {group.count === 1 ? 'desafio' : 'desafios'}</span></div>
        <span className="collection-open">Explorar coleção <span aria-hidden="true">↗</span></span>
      </a>
    </li>)}</ul> : <section className="standard-empty"><h2>Nenhuma coleção disponível.</h2><p>Os temas aparecerão quando houver desafios publicados no catálogo.</p><PracticeLink href="/practice" navigate={navigate}>Ir para a Biblioteca</PracticeLink></section>}
    <p className="collection-note">Um desafio pode fazer parte de mais de uma coleção.</p>
  </div>;
}
function DraftResume({ repository, navigate }) {
  const drafts = repository.available === false ? [] : repository.list();
  if (!drafts.length) return null;
  return <section className="library-resume" aria-labelledby="resume-title"><div><h2 id="resume-title">Continue de onde parou</h2><a href={standardHref('/practice?draft=with')} onClick={navigate}>Meus rascunhos</a></div><ul>{drafts.slice(0, 2).map(draft => <li key={draft.challenge.id + (draft.language || '')}><a href={standardHref(`/practice/${draft.challenge.id}${draft.language ? '?language=' + encodeURIComponent(draft.language) : ''}`)} onClick={navigate}><strong>{draft.challenge.title}</strong><span>{languageName(draft.language || draft.challenge.language)} · {draft.dirty ? 'Não salvo' : 'Salvo'}</span><b>Retomar <span aria-hidden="true">↗</span></b></a></li>)}</ul></section>;
}
export function Catalog({
  navigate,
  collection = challenges,
  repository = practiceDrafts
}) {
  const read = () => Object.fromEntries(new URLSearchParams(location.search));
  const [filters, setFilters] = useState(read);
  const [showFilters, setShowFilters] = useState(false);
  const filterId = React.useId();
  const activeFilters = ['difficulty', 'topic', 'draft'].filter(key => filters[key]).length;
  useEffect(() => {
    const update = () => setFilters(read());
    window.addEventListener('popstate', update);
    window.addEventListener('devleague-location-change', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('devleague-location-change', update); };
  }, []);
  function change(next) {
    setFilters(next);
    const params = new URLSearchParams(
      Object.entries(next).filter(([, value]) => value)
    );
    if (!repository.connected) params.set('mode', 'preview');
    history.replaceState(
      history.state,
      '',
      `${location.pathname}${params.size ? `?${params}` : ''}`
    );
    window.dispatchEvent(new Event('devleague-location-change'));
  }
  const items = filterChallenges(filters, collection).filter((challenge) => {
    if (repository.available === false) return true;
    const draft = repository.read(challenge);
    const hasDraft = Boolean(draft.savedAt || draft.dirty);
    return filters.draft === 'with'
      ? hasDraft
      : filters.draft === 'without'
        ? !hasDraft
        : true;
  });
  const topics = [...new Set(collection.flatMap((item) => item.topics))];
  return (
    <>
      <header className="library-heading"><h1>{filters.draft === 'with' ? 'Meus rascunhos' : 'Biblioteca'}</h1><p>{filters.draft === 'with' ? 'Retome seu código no desafio e na linguagem em que você parou.' : 'Encontre um desafio e pratique no seu ritmo.'}</p></header>
      {filters.draft !== 'with' && <DraftResume repository={repository} navigate={navigate}/>}
      <div className="library-filters">
        <label>
          Buscar por título ou tema
          <input
            name="query"
            type="search"
            autoComplete="off"
            placeholder="Ex.: strings…"
            value={filters.query ?? ''}
            onChange={(e) => change({ ...filters, query: e.target.value })}
          />
        </label>
        <button className="button secondary library-filter-toggle" aria-expanded={showFilters} aria-controls={filterId} onClick={() => setShowFilters(value => !value)}>Filtros{activeFilters > 0 ? ` (${activeFilters})` : ''}</button>
        <div id={filterId} className={'library-filter-options' + (showFilters ? ' is-open' : '')}>
        <label>
          Dificuldade
          <select
            aria-label="Dificuldade"
            value={filters.difficulty ?? ''}
            onChange={(e) => change({ ...filters, difficulty: e.target.value })}
          >
            <option value="">Todas</option>
            <option>Fácil</option>
            <option>Médio</option>
            <option>Difícil</option>
          </select>
        </label>
        <label>
          Tema
          <select
            aria-label="Tema"
            value={filters.topic ?? ''}
            onChange={(e) => change({ ...filters, topic: e.target.value })}
          >
            <option value="">Todos</option>
            {topics.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
        </label>
        <label>
            Rascunhos
            <select
              aria-label="Rascunhos"
              value={
                repository.available === false ? '' : (filters.draft ?? '')
              }
              disabled={repository.available === false}
              onChange={(event) =>
                change({ ...filters, draft: event.target.value })
              }
            >
              <option value="">Todos</option>
              <option value="with">Com rascunho</option>
              <option value="without">Sem rascunho</option>
            </select>
          </label>
        <button className="button quiet" onClick={() => change({})}>
          Limpar filtros
        </button>
        </div>
      </div>
      {repository.error && (
        <section className="standard-recovery">
          <p role="alert">
            Não foi possível consultar os rascunhos. A lista mostra os desafios
            publicados.
          </p>
          <button className="button secondary" onClick={repository.retry}>
            Atualizar rascunhos
          </button>
        </section>
      )}
      <p className="library-count" role="status" aria-live="polite">
        {items.length} de {collection.length} desafios
      </p>
      {items.length > 0 && <div className="library-columns" aria-hidden="true"><span>Desafio e temas</span><span>Dificuldade</span><span>Rascunho</span><span>Ação</span></div>}
      {items.length ? (
        <ChallengeList
          items={items}
          navigate={navigate}
          repository={repository}
        />
      ) : (
        <section className="standard-empty">
          <h2>Nenhum desafio nesta seleção.</h2>
          <p>Tente outro título ou limpe os filtros para ver toda a coleção.</p>
          <button className="button secondary" onClick={() => change({})}>
            Mostrar todos os desafios
          </button>
        </section>
      )}
    </>
  );
}
export function Workspace({ challenge, navigate, remote = null }) {
  const [localDraft, setDraft] = useState(() =>
    remote ? null : practiceDrafts.read(challenge)
  );
  const draft = remote?.draft ?? localDraft;
  const [panel, setPanel] = useState('statement');
  const editorHeading = React.useRef(null);
  const statementHeading = React.useRef(null);
  useEffect(() => {
    const warn = (event) => {
      if (draft.dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [draft.dirty]);
  return (
    <>
      <a
        className="standard-back"
        href={standardHref('/practice')}
        onClick={navigate}
      >
        Voltar à Biblioteca
      </a>
      <header className="standard-workspace-heading">
        <div>
          <p className="standard-caption">
            {challenge.difficulty} · {challenge.topics.join(' / ')}
          </p>
          <h1>{challenge.title}</h1>
        </div>
        <span>{languageName(challenge.language)}</span>
      </header>
      <div
        className="standard-panels"
        role="group"
        aria-label="Seção do desafio"
      >
        <button
          className="button secondary"
          aria-pressed={panel === 'statement'}
          aria-controls="standard-statement"
          onClick={() => {
            setPanel('statement');
            requestAnimationFrame(() => statementHeading.current?.focus());
          }}
        >
          Enunciado
        </button>
        <button
          className="button secondary"
          aria-pressed={panel === 'editor'}
          aria-controls="standard-editor"
          onClick={() => {
            setPanel('editor');
            requestAnimationFrame(() => editorHeading.current?.focus());
          }}
        >
          Editor
        </button>
      </div>
      <div className={`standard-workspace standard-panel-${panel}`}>
        <section
          id="standard-statement"
          className="standard-statement"
          aria-label="Enunciado"
        >
          <h2 ref={statementHeading} tabIndex={-1}>
            O problema
          </h2>
          <ProblemStatement source={challenge.statement} />
          {challenge.constraints && (
            <>
              <h2>Restrições</h2>
              <ProblemStatement source={challenge.constraints} />
            </>
          )}
          <h2>Exemplos públicos</h2>
          {challenge.examples.map(([input, output], index) => (
            <div className="standard-example" key={input}>
              <h3>Exemplo {index + 1}</h3>
              <p>{remote ? 'Entrada' : 'Chamada'}</p>
              <pre>
                <code>{input}</code>
              </pre>
              <p>Retorno esperado</p>
              <pre>
                <code>{output}</code>
              </pre>
            </div>
          ))}
          <p className="standard-caption">
            Siga o formato descrito no enunciado. Os exemplos são material de
            leitura; não são executados aqui.
          </p>
        </section>
        <section
          id="standard-editor"
          className="standard-editor"
          aria-label="Solução"
        >
          <div className="standard-editor-heading">
            <h2 ref={editorHeading} tabIndex={-1}>
              Sua solução
            </h2>
            <a href="#apos-editor">Pular editor</a>
          </div>
          {remote && (
            <label className="standard-language">
              Linguagem
              <select
                aria-label="Linguagem"
                value={challenge.language}
                disabled={draft.saving}
                onChange={(e) => remote.changeLanguage(e.target.value)}
              >
                {remote.languages.map((language) => (
                  <option key={language} value={language}>{languageName(language)}</option>
                ))}
              </select>
            </label>
          )}
          {draft.loaded === false ? (
            <p role="status">
              {draft.loading
                ? 'Carregando rascunho da conta…'
                : 'Rascunho indisponível. Tente carregar novamente.'}
            </p>
          ) : (
            <CodeEditor
              value={draft.code}
              onChange={(code) =>
                remote
                  ? remote.edit(code)
                  : setDraft(practiceDrafts.edit(challenge, code))
              }
              language={challenge.language}
              description={
                remote
                  ? 'Rascunho privado da sua conta. Seu código não será executado. Tab sai do editor. Limite: 64 KiB em UTF-8.'
                  : 'Prática demonstrativa. Seu código não será executado. Tab sai do editor. Limite: 20.000 caracteres.'
              }
              maxLength={remote ? 65536 : 20000}
            />
          )}
          <div id="apos-editor" className="standard-save">
            <p
              role="status"
              className={remote ? 'standard-sync' : undefined}
              data-state={remote?.syncState}
            >
              {remote
                ? remote.status
                : draft.dirty
                  ? 'Alterações ainda não salvas neste navegador.'
                  : draft.savedAt
                    ? `Rascunho salvo neste navegador às ${new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(draft.savedAt))}.`
                    : 'Código inicial. Nenhum rascunho salvo.'}
            </p>
            <button
              className="button primary"
              disabled={draft.loaded === false || draft.loading || draft.saving}
              onClick={() =>
                remote
                  ? remote.save()
                  : setDraft(practiceDrafts.save(challenge))
              }
            >
              {draft.saving ? 'Salvando…' : 'Salvar rascunho'}
            </button>
            <button
              className="button quiet"
              disabled={draft.loaded === false || draft.loading || draft.saving}
              onClick={() => {
                if (remote) {
                  remote.reset();
                  return;
                }
                if (
                  window.confirm(
                    'Apagar o rascunho deste desafio e restaurar o código inicial?'
                  )
                )
                  setDraft(practiceDrafts.reset(challenge));
              }}
            >
              Restaurar código inicial
            </button>
          </div>
          {remote && draft.error && (
            <div className="actions">
              <button
                className="button secondary"
                disabled={draft.saving}
                onClick={() => (draft.loaded ? remote.save() : remote.reload())}
              >
                Tentar novamente
              </button>
              {draft.loaded && (
                <button
                  className="button quiet"
                  disabled={draft.saving}
                  onClick={remote.reload}
                >
                  Recarregar rascunho da conta
                </button>
              )}
            </div>
          )}
          {draft.error && (
            <p role="alert" className="standard-error">
              {draft.error}
            </p>
          )}
          <p className="standard-caption">
            Salvar guarda seu texto, sem marcar o desafio como resolvido.
          </p>
        </section>
      </div>
    </>
  );
}
export function Standard({ path, navigate }) {
  const challenge = challenges.find((item) => path === `/practice/${item.id}`);
  return (
    <div className="standard">
      {path === '/home' ? (
        <Dashboard navigate={navigate} />
      ) : path === '/collections' ? (
        <Collections navigate={navigate}/>
      ) : path === '/practice' || path === '/dashboard' ? (
        <Catalog navigate={navigate} />
      ) : challenge ? (
        <Workspace
          key={challenge.id}
          challenge={challenge}
          navigate={navigate}
        />
      ) : (
        <section className="standard-empty">
          <h1>Desafio não encontrado.</h1>
          <p>Este endereço não pertence à coleção demonstrativa.</p>
          <PracticeLink href={standardHref('/practice')} navigate={navigate}>
            Explorar desafios
          </PracticeLink>
        </section>
      )}
    </div>
  );
}
