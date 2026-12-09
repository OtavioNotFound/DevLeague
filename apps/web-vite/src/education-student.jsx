import { StudentClassroomHome } from './classroom-home.jsx';
import { activityState, orderActivities, activityDeadline } from './activity-presentation.js';
import React, { useState, useEffect, useRef } from 'react';
import {
  EducationLayout,
  EducationNavigation
} from './education-shell.jsx';
export function StudentWorkspace({
  me,
  workspace,
  membership,
  selectedClass,
  assignments,
  progress,
  classReady = true,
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
  const [activityFilter, setActivityFilter] = useState('all');
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, [view, selectedId]);
  const showingWork = view === 'activities' && Boolean(selectedId);
  const selected = assignments.find(item => item.assignmentId === selectedId);
  const progressFor = assignment => progress.find(item => item.assignmentId === assignment.assignmentId);
  const list = orderActivities(assignments.filter(assignment =>
    assignment.title.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')) &&
    (activityFilter === 'all' || activityState(progressFor(assignment)) === activityFilter)
  ), assignment => activityState(progressFor(assignment)));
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
        {pending ? 'Atualizando dados…' : notice}
      </p>
      <p role="alert" className="connected-error">
        {error}
      </p>
      {!membership ? (
        <p className="edu-empty">
          {workspace
            ? 'Sua conta ainda não está vinculada a uma instituição. Peça ao professor ou responsável para confirmar seu acesso.'
            : 'Carregando seus vínculos…'}
        </p>
      ) : (
        <EducationLayout>
          <aside className="edu-sidebar">
            <p className="kicker">Meu aprendizado</p>
            <EducationNavigation
              items={[
                ['home', 'Visão da turma'],
                ['classes', 'Turmas'],
                ['activities', 'Atividades']
              ]}
              current={view}
              onNavigate={setView}
            />
<details className="institution-picker"><summary>Instituição <span title={membership.name}>{membership.name}</span></summary>            <label className="edu-class-filter">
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
            </label></details>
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
                <h1 ref={heading} tabIndex={-1}>
                  {showingWork ? selected?.title : view === 'home'
                    ? 'Meu trabalho na turma'
                    : view === 'classes'
                      ? 'Minhas turmas'
                      : 'Atividades'}
                </h1>
              </div>
            </header>
            {!classReady && error ? <section className="classroom-empty classroom-recovery"><h2>Não foi possível consultar as atividades</h2><p>Seus dados ainda não foram carregados. Use Atualizar dados para tentar novamente.</p></section> : showingWork ? <>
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
            ) : view === 'home' ? <StudentClassroomHome assignments={assignments} progress={progress} pending={pending || !classReady} onOpen={id => { if(!window.dispatchEvent(new Event('devleague-before-navigation',{cancelable:true}))) return; onAssignment(id); setView('activities'); }}/> : (
              <>
                <label className="edu-class-filter">
                  Buscar atividade
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <label className="edu-class-filter">
                  Situação da atividade
                  <select aria-label="Situação da atividade" value={activityFilter} onChange={event => setActivityFilter(event.target.value)}>
                    <option value="all">Todas as atividades</option>
                    <option value="pending">Para entregar</option>
                    <option value="submitted">Enviadas para revisão</option>
                    <option value="feedback">Com feedback</option>
                  </select>
                </label>
                <p className="student-list-summary" role="status">{list.length} {list.length === 1 ? 'atividade' : 'atividades'} nesta seleção. As que faltam entregar aparecem primeiro.</p>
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
                              {a.configuration?.deadline ? ' · ' + activityDeadline(a.configuration.deadline, Boolean(item?.submittedAt)) : ''}
                            </small>
                          </span>
                          <span className="student-item-action">{item?.feedbackReleasedAt ? 'Ver feedback' : item?.submittedAt ? 'Ver entrega' : 'Abrir atividade'} <span aria-hidden="true">↗</span></span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {!list.length && (
                  <p className="edu-empty">
                    {assignments.length ? 'Nenhuma atividade nesta seleção. Ajuste a busca ou escolha outra situação.' : 'Ainda não há atividades publicadas nesta turma. Enquanto aguarda, você pode praticar em Desafios.'}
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
