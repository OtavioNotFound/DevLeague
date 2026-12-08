import React, { useEffect, useState } from 'react';
import { CodeEditor } from './code-editor.jsx';
import { challenges, filterChallenges, topics } from './practice-data.js';
import { practiceDrafts } from './practice-drafts.js';
import './standard.css';

function PracticeLink({ href, navigate, children, primary = false }) {
  return (
    <a
      className={`button ${primary ? 'primary' : 'secondary'}`}
      href={href}
      onClick={navigate}
    >
      {children}
    </a>
  );
}
function ChallengeList({ items, navigate }) {
  return (
    <ul className="standard-list">
      {items.map((challenge) => {
        const draft = practiceDrafts.read(challenge);
        return (
          <li key={challenge.id}>
            <a href={`/practice/${challenge.id}`} onClick={navigate}>
              <div>
                <h3>{challenge.title}</h3>
                <p>{challenge.summary}</p>
                <span className="standard-topics">
                  {challenge.topics.join(' / ')} · JavaScript
                </span>
              </div>
              <div className="standard-row-meta">
                <span>{challenge.difficulty}</span>
                {(draft.savedAt || draft.dirty) && (
                  <span className="standard-draft">
                    {draft.dirty ? 'Rascunho nesta sessão' : 'Rascunho local'}
                  </span>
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
function Dashboard({ navigate }) {
  const [, refresh] = useState(0);
  const drafts = practiceDrafts.list();
  const last = drafts[0];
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
            {last ? last.challenge.title : 'A conta da expedição'}
          </h2>
          <p>
            {last
              ? last.dirty
                ? 'Há alterações mantidas nesta sessão. Salve para recuperar após fechar o navegador.'
                : 'Seu rascunho está salvo neste navegador. A próxima ideia pode começar daqui.'
              : 'Uma função, dois números e um ponto de partida. Abra o enunciado e experimente escrever sua solução.'}
          </p>
          <PracticeLink
            primary
            href={`/practice/${last?.challenge.id ?? challenges[0].id}`}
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
      <div className="standard-section-heading">
        <h2>Explore novos problemas</h2>
        <a href="/practice" onClick={navigate}>
          Ver os 6 desafios
        </a>
      </div>
      <ChallengeList items={challenges.slice(0, 3)} navigate={navigate} />
      <section className="standard-saved">
        <h2>Seus rascunhos</h2>
        {drafts.length ? (
          <>
            <ChallengeList
              items={drafts.map((draft) => draft.challenge)}
              navigate={navigate}
            />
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
          </>
        ) : (
          <p>
            Ainda não há rascunhos. Ao salvar uma solução, você poderá retomá-la
            aqui. Salvar não marca o desafio como resolvido.
          </p>
        )}
      </section>
      {challenges.some((challenge) => practiceDrafts.read(challenge).error) && (
        <p role="status" className="standard-error">
          Alguns rascunhos não puderam ser lidos ou apagados. Abra o desafio
          para recuperar o texto ou tentar novamente.
        </p>
      )}
    </>
  );
}
function Catalog({ navigate }) {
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
    history.replaceState(
      null,
      '',
      `/practice${params.size ? `?${params}` : ''}`
    );
  }
  const items = filterChallenges(filters);
  return (
    <>
      <header className="standard-intro">
        <h1>Escolha sua próxima ideia.</h1>
        <p>
          Seis desafios originais para explorar os fundamentos de JavaScript.
          Leia, escreva e guarde seu raciocínio.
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
        <button className="button quiet" onClick={() => change({})}>
          Limpar filtros
        </button>
      </div>
      <p className="standard-caption" role="status">
        {items.length} de {challenges.length} desafios
      </p>
      {items.length ? (
        <ChallengeList items={items} navigate={navigate} />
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
function Workspace({ challenge, navigate }) {
  const [draft, setDraft] = useState(() => practiceDrafts.read(challenge));
  const [panel, setPanel] = useState('statement');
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
      <a className="standard-back" href="/practice" onClick={navigate}>
        Voltar ao catálogo
      </a>
      <header className="standard-workspace-heading">
        <div>
          <p className="standard-caption">
            {challenge.difficulty} · {challenge.topics.join(' / ')}
          </p>
          <h1>{challenge.title}</h1>
        </div>
        <span>JavaScript</span>
      </header>
      <div
        className="standard-panels"
        role="group"
        aria-label="Seção do desafio"
      >
        <button
          className="button secondary"
          aria-pressed={panel === 'statement'}
          onClick={() => setPanel('statement')}
        >
          Enunciado
        </button>
        <button
          className="button secondary"
          aria-pressed={panel === 'editor'}
          onClick={() => setPanel('editor')}
        >
          Editor
        </button>
      </div>
      <div className={`standard-workspace standard-panel-${panel}`}>
        <section className="standard-statement" aria-label="Enunciado">
          <h2>O problema</h2>
          <p>{challenge.statement}</p>
          <h2>Exemplos públicos</h2>
          {challenge.examples.map(([input, output], index) => (
            <div className="standard-example" key={input}>
              <h3>Exemplo {index + 1}</h3>
              <p>Chamada</p>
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
            Implemente a função indicada, retornando o valor descrito. Os
            exemplos são material de leitura; não são executados aqui.
          </p>
        </section>
        <section className="standard-editor" aria-label="Solução">
          <div className="standard-editor-heading">
            <h2>Sua solução</h2>
            <a href="#apos-editor">Pular editor</a>
          </div>
          <CodeEditor
            value={draft.code}
            onChange={(code) => setDraft(practiceDrafts.edit(challenge, code))}
            language="javascript"
            description="Prática demonstrativa. Seu código não será executado. Tab sai do editor. Limite: 20.000 caracteres."
          />
          <div id="apos-editor" className="standard-save">
            <p role="status">
              {draft.dirty
                ? 'Alterações ainda não salvas neste navegador.'
                : draft.savedAt
                  ? `Rascunho salvo neste navegador às ${new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(draft.savedAt))}.`
                  : 'Código inicial. Nenhum rascunho salvo.'}
            </p>
            <button
              className="button primary"
              onClick={() => setDraft(practiceDrafts.save(challenge))}
            >
              Salvar rascunho
            </button>
            <button
              className="button quiet"
              onClick={() => {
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
          href="/dashboard"
          onClick={navigate}
          aria-current={path === '/dashboard' ? 'page' : undefined}
        >
          Visão geral
        </a>
        <a
          href="/practice"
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
          Persistência Standard no servidor indisponível neste incremento.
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
          <PracticeLink href="/practice" navigate={navigate}>
            Explorar desafios
          </PracticeLink>
        </section>
      )}
    </div>
  );
}
