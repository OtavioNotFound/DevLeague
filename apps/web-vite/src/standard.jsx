import { ChallengePreview, languageName } from './practice-visual.jsx';
import { ProblemStatement } from './problem-statement.jsx';
import React, { useEffect, useState } from 'react';
import { CodeEditor } from './code-editor.jsx';
import { challenges, filterChallenges } from './practice-data.js';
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
export function ChallengeList({
  items,
  navigate,
  repository = practiceDrafts
}) {
  return (
    <ul className="standard-list">
      {items.map((challenge) => {
        const draft = repository.read(challenge);
        return (
          <li key={`${challenge.id}:${challenge.resumeLanguage || ''}`}>
            <a
              href={standardHref(
                `/practice/${challenge.id}${draft.language ? `?language=${draft.language}` : ''}`
              )}
              onClick={navigate}
            >
              <ChallengePreview challenge={challenge}/>
              <div className="challenge-tile-body">
                <h3>{challenge.title}</h3>
                <p>{challenge.summary}</p>
                <span className="standard-topics">
                  {challenge.topics.join(' / ')} ·{' '}
                  {challenge.languages?.map(languageName).join(', ') || 'JavaScript'}
                </span>
              </div>
              <div className="standard-row-meta">
                <span className="standard-difficulty" data-level={challenge.difficulty}>{challenge.difficulty}</span>
                {(draft.savedAt || draft.dirty || repository.connected) && (
                  <span
                    className={
                      draft.savedAt || draft.dirty
                        ? 'standard-draft'
                        : 'standard-caption'
                    }
                  >
                    {draft.dirty
                      ? 'Rascunho nesta sessão'
                      : repository.available === false
                        ? 'Rascunhos indisponíveis'
                        : !draft.savedAt
                          ? 'Sem rascunho'
                          : repository.connected
                            ? 'Rascunho na conta'
                            : 'Rascunho local'}
                  </span>
                )}
                {repository.connected && draft.language && (
                  <span>{languageName(draft.language)}</span>
                )}
                <span className="standard-open">{draft.savedAt || draft.dirty ? 'Retomar' : 'Abrir desafio'} <span aria-hidden="true">↗</span></span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
export function Dashboard({ navigate, repository = practiceDrafts, collection = challenges }) {
  const [, refresh] = useState(0);
  const drafts = repository.list();
  const last = drafts[0];
  const challenge = last?.challenge || collection[0];
  const fresh = collection.filter(item => { const draft = repository.read(item); return !draft.savedAt && !draft.dirty; });
  const href = challenge ? `/practice/${challenge.id}${last?.language ? '?language=' + last.language : ''}` : '/practice';
  return <div className="practice-hub">
    <header className="practice-hub-heading"><div><p>Standard · prática individual</p><h1>Sua prática</h1></div><PracticeLink href="/practice" navigate={navigate}>Catálogo completo</PracticeLink></header>
    <div className="practice-hub-grid">
      <section className="standard-next" aria-labelledby="next-title">
        <div className="practice-next-content"><span className="practice-next-label">{last ? 'Continue de onde parou' : 'Pronto para começar?'}</span><h2 id="next-title">{challenge?.title || 'Explore o catálogo'}</h2>
          <p>{last ? last.dirty ? 'Há texto pendente nesta sessão. Continue e salve para guardar na conta.' : 'Seu rascunho está pronto para continuar.' : 'Leia o problema, explore os exemplos e escreva sua solução.'}</p>
          {challenge && <div className="practice-next-meta"><span className="standard-difficulty" data-level={challenge.difficulty}>{challenge.difficulty}</span><span>{languageName(last?.language) || challenge.languages?.map(languageName).join(' / ') || 'JavaScript'}</span></div>}
          <PracticeLink primary href={href} navigate={navigate}>{last ? 'Continuar rascunho' : 'Começar desafio'} <span aria-hidden="true">↗</span></PracticeLink>
        </div>
        {challenge && <ChallengePreview challenge={challenge} hero/>}
      </section>
      <aside className="practice-recent" aria-labelledby="recent-title"><div className="practice-panel-title"><h2 id="recent-title">Trabalho recente</h2><span>Rascunhos</span></div>
        {repository.available === false ? <p className="practice-empty">Não foi possível consultar seus rascunhos. Atualize os dados para conferir.</p> : drafts.length ? <ul>{drafts.slice(0,4).map(draft => <li key={draft.challenge.id + (draft.language || '')}><a href={standardHref(`/practice/${draft.challenge.id}${draft.language ? '?language='+draft.language : ''}`)} onClick={navigate}><span><strong>{draft.challenge.title}</strong><small>{languageName(draft.language) || 'JavaScript'} · {draft.dirty ? 'Não salvo' : repository.connected ? 'Na conta' : 'Neste navegador'}</small></span><span aria-hidden="true">↗</span></a></li>)}</ul> : <div className="practice-empty"><span aria-hidden="true">{'{ }'}</span><p>Ainda não há rascunhos.</p><p>Abra um desafio e salve sua ideia para continuar depois.</p></div>}
        <p className="practice-storage-note">{repository.connected ? 'Seus rascunhos ficam na conta.' : 'Demonstração: rascunhos neste navegador.'} Salvar não indica conclusão.</p>
      </aside>
    </div>
    {repository.error && <section className="standard-recovery" aria-label="Recuperação dos rascunhos"><p role="alert">Não foi possível consultar seus rascunhos. {repository.error}</p><button className="button secondary" onClick={repository.retry}>Atualizar rascunhos</button></section>}
    <div className="standard-section-heading"><h2>Para explorar</h2><a href={standardHref('/practice')} onClick={navigate}>Ver os {collection.length} desafios <span aria-hidden="true">↗</span></a></div>
    <ChallengeList items={(fresh.length && repository.available !== false ? fresh : collection).slice(0,3)} navigate={navigate} repository={repository}/>
    <footer className="practice-hub-footer"><p>Seu código não é executado nem avaliado automaticamente.</p>{!repository.connected && drafts.length > 0 && <button className="button quiet" onClick={() => { if(window.confirm('Apagar todos os rascunhos demonstrativos deste navegador e desta sessão?')) { challenges.forEach(item => practiceDrafts.reset(item)); refresh(v => v+1); } }}>Apagar todos os rascunhos</button>}</footer>
  </div>;
}
export function Catalog({
  navigate,
  collection = challenges,
  repository = practiceDrafts
}) {
  const read = () => Object.fromEntries(new URLSearchParams(location.search));
  const [filters, setFilters] = useState(read);
  useEffect(() => {
    const update = () => setFilters(read());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  function change(next) {
    setFilters(next);
    const params = new URLSearchParams(
      Object.entries(next).filter(([, value]) => value)
    );
    if (!repository.connected) params.set('mode', 'preview');
    history.replaceState(
      null,
      '',
      `/practice${params.size ? `?${params}` : ''}`
    );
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
      <header className="standard-intro">
        <h1>Desafios</h1>
        <p>
          {repository.connected
            ? 'Explore os desafios publicados. Leia, escreva e guarde seu raciocínio na sua conta.'
            : 'Seis desafios originais para explorar os fundamentos de JavaScript. Leia, escreva e guarde seu raciocínio.'}
        </p>
      </header>
      <div className="standard-filters">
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
        {repository.connected && (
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
        )}
        <button className="button quiet" onClick={() => change({})}>
          Limpar filtros
        </button>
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
      <p className="standard-caption" role="status">
        {items.length} de {collection.length} desafios
      </p>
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
        Voltar ao catálogo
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
      {path === '/dashboard' || path === '/home' ? (
        <Dashboard navigate={navigate} />
      ) : path === '/practice' ? (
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
