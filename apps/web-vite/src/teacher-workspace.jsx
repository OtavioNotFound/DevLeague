import { ClassroomRoster } from './education-classroom.jsx';
import {
  EducationLayout,
  EducationNavigation,
  EducationOverview
} from './education-shell.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { AssignmentForm } from './education-assignment.jsx';

const views = [
  ['home', 'Início', 'M4 12l8-8 8 8v8H4z'],
  ['classes', 'Turmas', 'M4 5h16v14H4z'],
  ['activities', 'Atividades', 'M4 5h16v14H4zM8 9h8M8 13h5'],
  ['library', 'Biblioteca de exercícios', 'M4 4h6v16H4zM14 4h6v16h-6z'],
  ['reviews', 'Entregas e feedback', 'M4 4h16v12H9l-5 4zM8 8h8M8 12h5'],
  ['projects', 'Progresso dos projetos', 'm4 13 5 5L20 6']
];
function Icon({ path }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
function readView() {
  const value = new URLSearchParams(location.search).get('educationView');
  return views.some(([id]) => id === value) ? value : 'home';
}

export function TeacherWorkspace({
  me,
  workspace,
  membership,
  selectedClass,
  classData,
  assignments,
  selectedId,
  pending,
  notice,
  error,
  onOrganization,
  onClassroom,
  onCreateAssignment,
  onSelectAssignment,
  onRefresh,
  onSignOut,
  children,
  classroomForm,
  enrollmentForm
}) {
  const [view, setView] = useState(readView);
  const [collapsed, setCollapsed] = useState(
    () => window.matchMedia('(max-width: 720px)').matches
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const dialog = useRef(null),
    heading = useRef(null),
    dirty = useRef(false);
  const [creating, setCreating] = useState(false);
  useEffect(() => {
    const onPop = () => setView(readView());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    const warn = (e) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);
  function navigate(e, id) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('educationView', id);
    history.pushState(null, '', url);
    setView(id);
    heading.current?.focus();
  }
  function openCreate() {
    setCreating(true);
    dirty.current = false;
    dialog.current.showModal();
  }
  function containDialogFocus(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeCreate();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = [
      ...dialog.current.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]'
      )
    ].filter((el) => el.getClientRects().length && !el.closest('[hidden]'));
    const first = controls[0],
      last = controls.at(-1);
    if (!first) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  function closeCreate() {
    if (pending) return;
    if (
      dirty.current &&
      !window.confirm('Descartar o rascunho ainda não salvo?')
    )
      return;
    dirty.current = false;
    dialog.current.close();
    setCreating(false);
  }
  const list = assignments.filter(
    (a) =>
      (view !== 'library' || a.configuration?.type !== 'software_project') &&
      (filter === 'all' ||
        (filter === 'published' ? !!a.publishedAt : !a.publishedAt)) &&
      a.title
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR'))
  );
  const hasSelected = list.some((a) => a.assignmentId === selectedId);
  const title = views.find(([id]) => id === view)?.[1];
  return (
    <EducationLayout
      className={`teacher-shell ${collapsed ? 'teacher-shell--compact' : ''}`}
      aria-busy={pending}
      data-view={view}
    >
      <aside className="teacher-sidebar">
        <div className="teacher-sidebar-heading">
          <span className="teacher-sidebar-label">Espaço do professor</span>
          <button
            type="button"
            className="button quiet teacher-toggle"
            aria-label={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            <Icon path="M4 4h16v16H4zM9 4v16" />
          </button>
        </div>
        <EducationNavigation
          items={views}
          current={view}
          collapsed={collapsed}
          onNavigate={(id) => navigate({ button: 0, preventDefault() {} }, id)}
        />
        <div className="teacher-sidebar-section">
          <label className="teacher-sidebar-label">
            Organização
            <select
              value={membership.organizationId}
              disabled={pending}
              onChange={(e) => onOrganization(e.target.value)}
            >
              {workspace.memberships.map((m) => (
                <option key={m.organizationId} value={m.organizationId}>
                  {m.name} · {m.role === 'TEACHER' ? 'Professor' : 'Aluno'}
                </option>
              ))}
            </select>
          </label>
          <h2 className="teacher-sidebar-label">Suas turmas</h2>
          <ul className="teacher-classrooms">
            {membership.classrooms.map((c, i) => (
              <li key={c.classroomId}>
                <button
                  type="button"
                  disabled={pending}
                  title={collapsed ? c.name : undefined}
                  aria-label={c.name}
                  aria-current={
                    selectedClass?.classroomId === c.classroomId
                      ? 'true'
                      : undefined
                  }
                  onClick={() => onClassroom(c.classroomId)}
                >
                  <span className="teacher-class-mark" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="teacher-sidebar-label">{c.name}</span>
                  <span className="sr-only">{collapsed ? c.name : ''}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="teacher-sidebar-label teacher-new-class">
            {classroomForm}
          </div>
        </div>
        <p className="teacher-sidebar-label teacher-sidebar-note">
          Piloto 18+
          <br />
          Revisão humana. Sem avaliação automática.
        </p>
      </aside>
      <section className="teacher-main">
        <header className="teacher-toolbar">
          <div>
            <strong>{me?.username ?? 'Professor'}</strong>
            <span className="teacher-account-role">Professor responsável</span>
          </div>
          <div className="actions">
            <button
              className="button quiet"
              disabled={pending}
              onClick={onRefresh}
            >
              Atualizar dados
            </button>
            <button
              className="button quiet"
              disabled={pending}
              onClick={onSignOut}
            >
              Sair
            </button>
          </div>
        </header>
        <div className="teacher-context">
          <p>
            Education <span aria-hidden="true">/</span>{' '}
            {selectedClass?.name ?? 'Suas turmas'}
          </p>
          <p className="muted teacher-persistence">
            Ambiente conectado · confirmação pelo servidor
          </p>
        </div>
        <header className="teacher-page-heading">
          <div>
            <h2 ref={heading} tabIndex={-1}>
              {title}
            </h2>
            <p className="muted">
              {view === 'activities'
                ? 'Planeje a prática. Acompanhe cada entrega.'
                : view === 'library'
                  ? 'Exercícios da turma selecionada, com seus enunciados e versões.'
                  : view === 'reviews'
                    ? 'Escolha uma atividade para revisar e publicar o feedback.'
                    : 'Acompanhe os marcos informados pelos alunos.'}
            </p>
          </div>
          {selectedClass && (
            <button
              type="button"
              className="button primary teacher-create"
              disabled={pending}
              onClick={openCreate}
            >
              <span aria-hidden="true">+</span> Criar atividade
            </button>
          )}
        </header>
        <p className="status teacher-status" role="status">
          {pending ? 'Consultando a API…' : notice}
        </p>
        <p role="alert" className="connected-error">
          {error}
        </p>
        {!selectedClass ? (
          <div className="teacher-empty">
            <h3>Sua primeira turma começa aqui.</h3>
            <p>
              Crie uma turma na navegação para preparar exercícios e projetos.
            </p>
          </div>
        ) : (
          <>
            <div className="teacher-class-context">
              <h3>{selectedClass.name}</h3>
              <span>
                {classData
                  ? `${classData.enrollments?.length ?? 0} matrícula(s)`
                  : 'Carregando matrículas…'}
              </span>
              <details>
                <summary>Matricular aluno</summary>
                <p className="muted">
                  O aluno precisa de cadastro e vínculo STUDENT nesta
                  organização.
                </p>
                {enrollmentForm}
              </details>
            </div>
            {view === 'home' ? (
              <>
                <EducationOverview
                  pendingCount={null}
                  scopeLabel={selectedClass.name}
                  onOpen={() =>
                    navigate({ button: 0, preventDefault() {} }, 'reviews')
                  }
                />
                <p className="muted">
                  Esta visão usa somente os dados da turma selecionada. Abra uma
                  atividade para carregar suas entregas.
                </p>
                <h3>Atividades da turma</h3>
                <ul className="edu-list">
                  {assignments.map((a) => (
                    <li key={a.assignmentId}>
                      <button
                        disabled={pending}
                        onClick={() => {
                          onSelectAssignment(a.assignmentId);
                          navigate(
                            { button: 0, preventDefault() {} },
                            'activities'
                          );
                        }}
                      >
                        <span>
                          <strong>{a.title}</strong>
                          <small>
                            {a.publishedAt ? 'Publicada' : 'Rascunho'} · versão{' '}
                            {a.version}
                          </small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : view === 'classes' ? (
              <ClassroomRoster
                students={(classData?.enrollments || []).map((e) => ({
                  id: e.studentId
                }))}
              />
            ) : view === 'projects' ? (
              <section className="teacher-projects">
                <p className="preview-note">
                  Conclusão declarada pelo aluno; não verificada pelo professor.
                </p>
                {classData?.projectProgress?.length ? (
                  classData.projectProgress.map((p) => (
                    <article key={p.studentId + p.assignmentId + p.version}>
                      <h3>
                        {assignments.find(
                          (a) => a.assignmentId === p.assignmentId
                        )?.title ?? 'Projeto'}{' '}
                        · versão {p.version}
                      </h3>
                      <p className="muted">
                        Aluno <code>{p.studentId}</code>
                      </p>
                      <ul>
                        {p.milestones.map((m, i) => (
                          <li key={i}>
                            <strong>Marco {i + 1}</strong>
                            <span>
                              {m.completed ? 'Declarado concluído' : 'Pendente'}
                            </span>
                            <p>{m.reference}</p>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))
                ) : (
                  <div className="teacher-empty">
                    <h3>Nenhum progresso informado.</h3>
                    <p>
                      Os marcos aparecerão quando os alunos salvarem o progresso
                      de um projeto.
                    </p>
                  </div>
                )}
              </section>
            ) : (
              <>
                <div className="teacher-list-tools">
                  <label className="teacher-search">
                    <Icon path="m16 16 4 4M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0" />
                    <span className="sr-only">Buscar atividades</span>
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Buscar atividades…"
                    />
                  </label>
                  <label className="teacher-filter">
                    <span className="sr-only">Estado da atividade</span>
                    <select
                      aria-label="Estado da atividade"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="all">Todos os estados</option>
                      <option value="draft">Rascunhos</option>
                      <option value="published">Publicadas</option>
                    </select>
                  </label>
                  <span className="teacher-result-count">
                    {list.length} atividade(s)
                  </span>
                </div>
                {!list.length ? (
                  <div className="teacher-empty">
                    <Icon path="M4 5h16v14H4zM8 9h8M8 13h5" />
                    <h3>
                      {assignments.length
                        ? 'Nenhuma atividade nesta seleção.'
                        : 'O próximo desafio começa com você.'}
                    </h3>
                    <p>
                      {assignments.length
                        ? 'Ajuste a busca ou o estado da atividade.'
                        : 'Crie um exercício de programação ou um projeto completo para esta turma.'}
                    </p>
                    {!assignments.length && (
                      <button
                        className="button secondary"
                        onClick={openCreate}
                        disabled={pending}
                      >
                        Preparar primeira atividade
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="teacher-list-detail">
                    <section
                      className="teacher-assignment-index"
                      aria-label="Atividades da turma"
                    >
                      <ul>
                        {list.map((a) => (
                          <li key={a.assignmentId}>
                            <button
                              type="button"
                              disabled={pending}
                              aria-current={
                                a.assignmentId === selectedId
                                  ? 'true'
                                  : undefined
                              }
                              onClick={() => onSelectAssignment(a.assignmentId)}
                            >
                              <span className="teacher-item-meta">
                                {a.configuration?.type === 'software_project'
                                  ? 'Projeto completo'
                                  : 'Exercício de programação'}
                                <span
                                  className={`teacher-state ${a.publishedAt ? 'teacher-state--published' : ''}`}
                                >
                                  {a.publishedAt ? 'Publicada' : 'Rascunho'}
                                </span>
                              </span>
                              <strong>{a.title}</strong>
                              <span className="teacher-item-footer">
                                Versão {a.version}
                                <span>
                                  {a.configuration?.deadline
                                    ? new Intl.DateTimeFormat('pt-BR', {
                                        day: '2-digit',
                                        month: 'short'
                                      }).format(
                                        new Date(a.configuration.deadline)
                                      )
                                    : 'Sem prazo definido'}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section
                      className="teacher-detail"
                      aria-label="Detalhe da atividade"
                    >
                      {hasSelected ? (
                        typeof children === 'function' ? (
                          children(view)
                        ) : (
                          children
                        )
                      ) : (
                        <div className="teacher-empty">
                          <h3>Escolha uma atividade.</h3>
                          <p>
                            Abra um item da lista para consultar o enunciado e
                            as entregas.
                          </p>
                        </div>
                      )}
                    </section>
                  </div>
                )}
              </>
            )}
          </>
        )}
        <details className="teacher-account-details">
          <summary>Identificação para matrícula</summary>
          <p className="muted">
            Seu ID para matrícula: <code>{me?.id}</code>
          </p>
        </details>
      </section>
      <dialog
        className="teacher-author-dialog"
        ref={dialog}
        aria-labelledby="teacher-author-title"
        onKeyDown={containDialogFocus}
        onCancel={(e) => {
          e.preventDefault();
          closeCreate();
        }}
      >
        <header>
          <div>
            <p className="muted">{selectedClass?.name}</p>
            <h2 id="teacher-author-title">Criar atividade</h2>
          </div>
          <button
            type="button"
            className="button quiet"
            disabled={pending}
            onClick={closeCreate}
          >
            Fechar
          </button>
        </header>
        <p className="muted">
          Salve como rascunho. A publicação é uma ação separada.
        </p>
        {creating && (
          <AssignmentForm
            pending={pending}
            assignments={assignments}
            guided
            onDirty={() => {
              dirty.current = true;
            }}
            onSave={async (v) => {
              const ok = await onCreateAssignment(v);
              if (ok) {
                dirty.current = false;
                dialog.current.close();
                setCreating(false);
              }
              return ok;
            }}
          />
        )}
        {error && (
          <p role="alert" className="connected-error">
            {error}
          </p>
        )}
      </dialog>
    </EducationLayout>
  );
}
