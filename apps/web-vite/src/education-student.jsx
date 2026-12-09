import React, { useState, useEffect } from 'react';
import {
  EducationLayout,
  EducationNavigation,
  EducationOverview
} from './education-shell.jsx';
export function StudentWorkspace({
  me,
  workspace,
  membership,
  selectedClass,
  assignments,
  progress,
  selectedId,
  pending,
  notice,
  error,
  onOrganization,
  onClassroom,
  onAssignment,
  onRefresh,
  children
}) {
  const readView = () =>
    ['home', 'classes', 'activities'].includes(
      new URLSearchParams(location.search).get('educationView')
    )
      ? new URLSearchParams(location.search).get('educationView')
      : 'home';
  const [view, setCurrentView] = useState(readView);
  function setView(next) {
    const url = new URL(location.href);
    url.searchParams.set('educationView', next);
    history.pushState(null, '', url);
    setCurrentView(next);
  }
  useEffect(() => {
    const pop = () => setCurrentView(readView());
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const [query, setQuery] = useState('');
  const showingWork = view === 'activities' && Boolean(selectedId);
  const selected = assignments.find(item => item.assignmentId === selectedId);
  const list = assignments
    .filter((a) =>
      a.title
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR'))
    )
    .toSorted((a, b) =>
      (a.configuration?.deadline || '9999').localeCompare(
        b.configuration?.deadline || '9999'
      )
    );
  return (
    <section className="edu-product" aria-busy={pending}>
      <header className="workspace-bar">
        <div className="actions">
          <button
            className="button secondary"
            disabled={pending}
            onClick={onRefresh}
          >
            Atualizar dados
          </button>
        </div>
      </header>
      <p role="status" className="edu-notice">
        {pending ? 'Consultando a API…' : notice}
      </p>
      <p role="alert" className="connected-error">
        {error}
      </p>
      {!membership ? (
        <p className="edu-empty">
          {workspace
            ? 'Sua conta precisa de vínculo com uma organização. Solicite ao responsável pelo piloto.'
            : 'Carregando seus vínculos…'}
        </p>
      ) : (
        <EducationLayout>
          <aside className="edu-sidebar">
            <p className="kicker">Meu aprendizado</p>
            <EducationNavigation
              items={[
                ['home', 'Início'],
                ['classes', 'Turmas'],
                ['activities', 'Atividades']
              ]}
              current={view}
              onNavigate={setView}
            />
            <label className="edu-class-filter">
              Organização
              <select
                aria-label="Organização"
                value={membership.organizationId}
                disabled={pending}
                onChange={(e) => onOrganization(e.target.value)}
              >
                {workspace.memberships.map((m) => (
                  <option value={m.organizationId} key={m.organizationId}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="edu-class-filter">
              Turma
              <select
                aria-label="Turma"
                value={selectedClass?.classroomId || ''}
                disabled={pending || !membership.classrooms.length}
                onChange={(e) => onClassroom(e.target.value)}
              >
                {!membership.classrooms.length && (
                  <option value="">Aguardando matrícula</option>
                )}
                {membership.classrooms.map((c) => (
                  <option value={c.classroomId} key={c.classroomId}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </aside>
          <div className={"edu-content" + (showingWork ? " edu-content--detail" : "")}>
            <header className="edu-heading">
              <div>
                <p className="kicker">{selectedClass?.name || 'Suas turmas'}</p>
                <h1>
                  {showingWork ? selected?.title : view === 'home'
                    ? 'Continue construindo.'
                    : view === 'classes'
                      ? 'Minhas turmas'
                      : 'Atividades'}
                </h1>
              </div>
            </header>
            {view === 'home' && (
              <EducationOverview
                teacher={false}
                pendingCount={progress.filter((a) => !a.submittedAt).length}
                scopeLabel={selectedClass?.name}
                onOpen={() => setView('activities')}
              />
            )}
            {showingWork ? <>
              <button className="button quiet" onClick={() => {
                if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
                onAssignment('');
              }}>← Voltar às atividades</button>
              {children}
            </> : view === 'classes' ? (
              <div className="edu-class-list">
                {membership.classrooms.map((c) => (
                  <section key={c.classroomId}>
                    <h3>{c.name}</h3>
                    <button
                      className="button secondary"
                      disabled={pending}
                      onClick={() => {
                        onClassroom(c.classroomId);
                        setView('activities');
                      }}
                    >
                      Abrir atividades
                    </button>
                  </section>
                ))}
              </div>
            ) : (
              <>
                <label className="edu-class-filter">
                  Buscar atividade
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <ul className="edu-list">
                  {list.map((a) => {
                    const item = progress.find(
                      (p) => p.assignmentId === a.assignmentId
                    );
                    return (
                      <li key={a.assignmentId}>
                        <button
                          disabled={pending}
                          aria-current={
                            a.assignmentId === selectedId ? 'true' : undefined
                          }
                          onClick={() => {
                            if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
                            onAssignment(a.assignmentId);
                            setView('activities');
                          }}
                        >
                          <span>
                            <strong>{a.title}</strong>
                            <small>
                              {item?.feedbackReleasedAt
                                ? 'Feedback disponível'
                                : item?.submittedAt
                                  ? 'Entregue · aguardando revisão'
                                  : 'Aguardando entrega'}
                              {a.configuration?.deadline
                                ? ' · Prazo ' +
                                  new Date(
                                    a.configuration.deadline
                                  ).toLocaleDateString('pt-BR')
                                : ''}
                            </small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {!list.length && (
                  <p className="edu-empty">
                    Nenhuma atividade nesta seleção. Confira a turma ou aguarde
                    uma publicação.
                  </p>
                )}
              </>
            )}
            <details>
              <summary>Identificação para matrícula</summary>
              <p className="muted">
                Seu ID para matrícula <code>{me?.id}</code>
              </p>
            </details>
          </div>
        </EducationLayout>
      )}
    </section>
  );
}
