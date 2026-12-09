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
              <div>
                <h3>{challenge.title}</h3>
                <p>{challenge.summary}</p>
                <span className="standard-topics">
                  {challenge.topics.join(' / ')} ·{' '}
                  {challenge.languages?.join(', ') || 'JavaScript'}
                </span>
              </div>
              <div className="standard-row-meta">
                <span>{challenge.difficulty}</span>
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
                  <span>{draft.language}</span>
                )}
                <span aria-hidden="true">↗</span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
export function Dashboard({
  navigate,
  repository = practiceDrafts,
  collection = challenges
}) {
  const [, refresh] = useState(0);
  const drafts = repository.list();
  const last = drafts[0];
  const fresh = collection.filter((challenge) => {
    const draft = repository.read(challenge);
    return !draft.savedAt && !draft.dirty;
  });
  return (
    <>
      <header className="standard-intro">
        <h1>
          Um problema.
          <br />
          Uma nova perspectiva.
        </h1>
        <p>
          Seu espaço de prática individual. Explore uma ideia, escreva sua
          solução e continue no seu ritmo.
        </p>
      </header>
      <section className="standard-next" aria-labelledby="next-title">
        <div>
          <p className="standard-caption">
            {last ? 'Continue de onde parou' : 'Seu primeiro desafio'}
          </p>
          <h2 id="next-title">
            {last
              ? last.challenge.title
              : collection[0]?.title || 'Explore o catálogo'}
          </h2>
          <p>
            {last
              ? last.dirty
                ? 'Há alterações mantidas nesta sessão. Salve para recuperar após fechar o navegador.'
                : repository.connected
                  ? 'Seu rascunho está salvo na sua conta. Continue em qualquer navegador.'
                  : 'Seu rascunho está salvo neste navegador. A próxima ideia pode começar daqui.'
              : repository.available === false
                ? 'O catálogo está disponível. Atualize seus rascunhos para conferir de onde continuar.'
                : repository.connected
                  ? 'Abra um desafio publicado, leia os exemplos e escreva sua solução. Salve para continuar em qualquer navegador.'
                  : 'Uma função, dois números e um ponto de partida. Abra o enunciado e experimente escrever sua solução.'}
          </p>
          <PracticeLink
            primary
            href={`/practice/${last?.challenge.id ?? collection[0]?.id ?? ''}${last?.language ? `?language=${last.language}` : ''}`}
            navigate={navigate}
          >
            {last ? 'Retomar rascunho' : 'Começar a praticar'}
          </PracticeLink>
        </div>
        <div className="standard-next-aside">
          <span aria-hidden="true">{'{ }'}</span>
          <p>
            {last
              ? 'Rascunho não é conclusão.'
              : 'Não precisa acertar de primeira.'}
          </p>
          <p>Sem execução ou avaliação automática neste incremento.</p>
        </div>
      </section>
      {repository.error && (
        <section
          className="standard-recovery"
          aria-label="Recuperação dos rascunhos"
        >
          <p role="alert">
            Não foi possível consultar seus rascunhos. {repository.error}
          </p>
          <button className="button secondary" onClick={repository.retry}>
            Atualizar rascunhos
          </button>
        </section>
      )}
      <div className="standard-section-heading">
        <h2>
          {fresh.length && repository.available !== false
            ? 'Explore novos problemas'
            : 'Explore o catálogo'}
        </h2>
        <a href={standardHref('/practice')} onClick={navigate}>
          Ver os {collection.length} desafios
        </a>
      </div>
      <ChallengeList
        items={(fresh.length && repository.available !== false
          ? fresh
          : collection
        ).slice(0, 3)}
        navigate={navigate}
        repository={repository}
      />
      <section className="standard-saved">
        <h2>Seus rascunhos</h2>
        {repository.connected && drafts.length > 0 && (
          <p>
            {drafts.length} {drafts.length === 1 ? 'rascunho' : 'rascunhos'} em{' '}
            {new Set(drafts.map((draft) => draft.challenge.id)).size}{' '}
            {new Set(drafts.map((draft) => draft.challenge.id)).size === 1
              ? 'desafio'
              : 'desafios'}
            . Salvar guarda seu texto; não indica conclusão.
          </p>
        )}
        {drafts.length ? (
          <>
            <ChallengeList
              items={drafts.map((draft) => draft.challenge)}
              navigate={navigate}
              repository={repository}
            />
            {!repository.connected && (
              <button
                className="button quiet"
                onClick={() => {
                  if (
                    window.confirm(
                      'Apagar todos os rascunhos demonstrativos deste navegador e desta sessão?'
                    )
                  ) {
                    challenges.forEach((challenge) =>
                      practiceDrafts.reset(challenge)
                    );
                    refresh((v) => v + 1);
                  }
                }}
              >
                Apagar todos os rascunhos
              </button>
            )}
          </>
        ) : (
          <p>
            {repository.available === false
              ? 'Seus rascunhos não puderam ser consultados. Atualize os dados antes de concluir que não há texto salvo.'
              : 'Ainda não há rascunhos. Ao salvar uma solução, você poderá retomá-la aqui. Salvar não marca o desafio como resolvido.'}
          </p>
        )}
      </section>
      {collection.some((challenge) => repository.read(challenge).error) && (
        <p role="status" className="standard-error">
          {repository.connected
            ? 'Há rascunhos com falha de sincronização nesta sessão. Abra o desafio para conferir seu texto e tentar novamente.'
            : 'Alguns rascunhos não puderam ser lidos ou apagados. Abra o desafio para recuperar o texto ou tentar novamente.'}
        </p>
      )}
    </>
  );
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
        <h1>Escolha sua próxima ideia.</h1>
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
        <span>{challenge.language}</span>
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
          <div className="standard-problem-text">{challenge.statement}</div>
          {challenge.constraints && (
            <>
              <h2>Restrições</h2>
              <div className="standard-problem-text">
                {challenge.constraints}
              </div>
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
                  <option key={language}>{language}</option>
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
      <nav className="standard-nav" aria-label="Prática individual">
        <a
          href={standardHref('/dashboard')}
          onClick={navigate}
          aria-current={path === '/dashboard' ? 'page' : undefined}
        >
          Visão geral
        </a>
        <a
          href={standardHref('/practice')}
          onClick={navigate}
          aria-current={path.startsWith('/practice') ? 'page' : undefined}
        >
          Desafios
        </a>
        <span>Standard</span>
      </nav>
      <aside className="standard-notice">
        <strong>Demonstração individual</strong>
        <span>
          Exemplos sintéticos. Rascunhos apenas neste navegador, sem
          sincronização com sua conta. Não insira dados pessoais ou segredos.
          Este modo não usa persistência Standard no servidor.
        </span>
      </aside>
      {path === '/dashboard' ? (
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
