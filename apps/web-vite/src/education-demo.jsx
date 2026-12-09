import { orderActivities, activityDeadline } from './activity-presentation.js';
import { useEducationDemo } from './education-demo-state.jsx';
import { ClassroomRoster } from './education-classroom.jsx';
import {
  EducationLayout,
  EducationNavigation,
  EducationOverview
} from './education-shell.jsx';
import { ReviewQueue } from './education-review.jsx';
import React, { useEffect, useRef, useState } from 'react';
import {
  AssignmentForm,
  AssignmentBrief,
  AssignmentEditor,
  StudentWork
} from './education-assignment.jsx';
import './education-product.css';

const destinations = [
  ['home', 'Visão da turma'],
  ['classes', 'Turmas'],
  ['activities', 'Atividades'],
  ['reviews', 'Correções']
];
function readLocation() {
  const params = new URLSearchParams(location.search);
  const screen = params.get('educationView');
  return {
    screen: destinations.some(([id]) => id === screen) ? screen : 'home',
    id: params.get('activity')
  };
}
export function EducationDemo() {
  const { data, setData, role, setRole } = useEducationDemo();
  const [route, setRoute] = useState(readLocation);
  const [classId, setClassId] = useState('all');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [dialogType, setDialogType] = useState(null);
  const dialog = useRef(null),
    opener = useRef(null),
    heading = useRef(null),
    dirty = useRef(false);
  const teacher = role === 'teacher';
  useEffect(() => {
    const pop = () => setRoute(readLocation());
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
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
  function navigate(screen, id = null) {
    const url = new URL(location.href);
    url.searchParams.set('educationView', screen);
    if (id) url.searchParams.set('activity', id);
    else url.searchParams.delete('activity');
    history.pushState(null, '', url);
    setRoute({ screen, id });
    setNotice('');
    setQuery('');
    setFilter('all');
    requestAnimationFrame(() => heading.current?.focus());
  }
  function open(type, event) {
    opener.current = event.currentTarget;
    dirty.current = false;
    setDialogType(type);
    dialog.current.showModal();
  }
  function close() {
    if (
      dirty.current &&
      !window.confirm('Descartar as alterações deste formulário?')
    )
      return;
    dirty.current = false;
    dialog.current.close();
    setDialogType(null);
    opener.current?.focus();
  }
  function saveWork(id, update, message) {
    setData((current) => ({
      ...current,
      work: { ...current.work, [id]: { ...current.work[id], ...update } }
    }));
    setNotice(message);
  }
  function status(assignment) {
    const work = data.work[assignment.assignmentId];
    if (!assignment.publishedAt) return 'Rascunho';
    if (work?.feedback?.published) return 'Feedback disponível';
    if (work?.submission) return 'Aguardando correção';
    return teacher ? 'Publicada' : 'Para entregar';
  }
  const available = data.assignments.filter(
    (a) =>
      (teacher || a.publishedAt || data.work[a.assignmentId]?.submission) &&
      (classId === 'all' || a.classroomId === classId)
  );
  const reviewCount = available.reduce((total, a) => {
    const work = data.work[a.assignmentId];
    return (
      total +
      (work?.submission && !work.feedback?.published ? 1 : 0) +
      (work?.extraReviews || []).filter((r) => !r.feedback?.releasedAt).length
    );
  }, 0);
  const selected = available.find((a) => a.assignmentId === route.id);
  const filtered = available.filter(
    (a) =>
      a.title
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR')) &&
      (filter === 'all' || status(a) === filter) &&
      (route.screen !== 'reviews' || data.work[a.assignmentId]?.submission)
  );
  const priority = a => teacher ? a.publishedAt ? 'published' : 'draft' : data.work[a.assignmentId]?.feedback?.published ? 'feedback' : data.work[a.assignmentId]?.submission ? 'submitted' : 'pending';
  const visible = orderActivities(filtered, priority);
  const work = data.work[selected?.assignmentId] || {};
  const title =
    destinations.find(([id]) => id === route.screen)?.[1] || 'Início';
  const upcoming = orderActivities(available.filter(a => a.publishedAt), priority);
  function activityRows(items) {
    return items.length ? (
      <ul className="edu-list">
        {items.map((a) => (
          <li key={a.assignmentId}>
            <button
              onClick={() =>
                navigate(
                  route.screen === 'reviews' ? 'reviews' : 'activities',
                  a.assignmentId
                )
              }
            >
              <span>
                <small>
                  {data.classrooms.find((c) => c.id === a.classroomId)?.name} ·{' '}
                  {a.configuration.type === 'software_project'
                    ? 'Projeto'
                    : 'Exercício'}
                </small>
                <strong>{a.title}</strong>
              </span>
              <span className="edu-state">
                {status(a)}{a.configuration.deadline && <small className="activity-deadline">{activityDeadline(a.configuration.deadline, Boolean(data.work[a.assignmentId]?.submission))}</small>} <span aria-hidden="true">↗</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    ) : (
      <p className="edu-empty">
        Nenhuma atividade neste filtro. Experimente outra busca ou selecione uma
        turma.
      </p>
    );
  }
  return (
    <section className="edu-product">
      <div className="edu-demo-bar">
        <p>
          <strong>Demonstração</strong> · Perfis adultos fictícios. Dados desta
          sessão são apagados ao recarregar.
        </p>
        <div
          className="actions"
          role="group"
          aria-label="Perfil da demonstração"
        >
          <button
            aria-pressed={teacher}
            onClick={() => {
              if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
              setRole('teacher');
              navigate('home');
            }}
          >
            Professor
          </button>
          <button
            aria-pressed={!teacher}
            onClick={() => {
              if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
              setRole('student');
              navigate('home');
            }}
          >
            Aluno
          </button>
        </div>
      </div>
      <EducationLayout>
        <aside className="edu-sidebar">
          <p className="kicker">Education</p>
          <p className="edu-person">
            {teacher ? 'Espaço do professor' : 'Meu aprendizado'}
          </p>
          <EducationNavigation
            items={destinations.filter(([id]) => teacher || id !== 'reviews')}
            current={route.screen}
            onNavigate={navigate}
            preview
            counts={{ reviews: reviewCount }}
          />
          <label className="edu-class-filter">
            Turma
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                navigate('activities');
              }}
            >
              <option value="all">Todas as turmas</option>
              {data.classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <p className="muted edu-sidebar-note">
            Aprender construindo.
            <br />
            Evoluir com feedback.
          </p>
        </aside>
        <div className="edu-content">
          <header className="edu-heading">
            <div>
              <p className="kicker">
                {teacher ? 'Professor' : 'Aluno'} / {title}
              </p>
              <h1 ref={heading} tabIndex={-1}>
                {selected
                  ? selected.title
                  : route.screen === 'home'
                    ? teacher
                      ? 'Seu próximo passo.'
                      : 'Continue construindo.'
                    : title}
              </h1>
              <p className="muted">
                {route.screen === 'home'
                  ? teacher
                    ? 'Acompanhe as entregas e prepare a próxima aula.'
                    : 'Suas atividades, entregas e feedback em um só lugar.'
                  : 'Organize o trabalho com foco no que importa agora.'}
              </p>
            </div>
            {teacher && (
              <button
                className="button primary"
                onClick={(e) =>
                  open(route.screen === 'classes' ? 'class' : 'assignment', e)
                }
              >
                {route.screen === 'classes' ? 'Criar turma' : 'Criar atividade'}
              </button>
            )}
          </header>
          <p role="status" className="edu-notice">
            {notice}
          </p>
          {selected ? (
            <>
              <button
                className="button quiet"
                onClick={() => navigate(route.screen)}
              >
                ← Voltar à lista
              </button>
              <div className="edu-detail-meta">
                <span>{status(selected)}</span>
                <span>Versão {selected.version}</span>
              </div>
              {teacher ? (
                <>
                  <details open={route.screen !== 'reviews'}>
                    <summary>Enunciado e configuração da atividade</summary>
                    <AssignmentBrief assignment={selected} />
                    <p className="instruction-text">{selected.instructions}</p>
                    <div className="actions">
                      {!selected.publishedAt && (
                        <button
                          className="button primary"
                          onClick={() => {
                            const c = selected.configuration;
                            if (
                              c.type === 'software_project' &&
                              (!c.requirements.trim() ||
                                !c.deliverables.trim() ||
                                !c.rubric.length)
                            ) {
                              setNotice(
                                'Preencha requisitos, entregáveis e ao menos um critério antes de publicar o projeto.'
                              );
                              return;
                            }
                            setData((current) => ({
                              ...current,
                              assignments: current.assignments.map((a) =>
                                a === selected
                                  ? {
                                      ...a,
                                      publishedAt: new Date().toISOString()
                                    }
                                  : a
                              )
                            }));
                            setNotice('Atividade publicada para a turma.');
                          }}
                        >
                          Publicar atividade
                        </button>
                      )}
                    </div>
                    <AssignmentEditor
                      key={selected.assignmentId + selected.version}
                      assignment={selected}
                      onSave={async (values) => {
                        setData((current) => ({
                          ...current,
                          assignments: current.assignments.map((a) =>
                            a === selected
                              ? {
                                  ...a,
                                  ...values,
                                  publishedAt: null,
                                  version: a.publishedAt
                                    ? a.version + 1
                                    : a.version
                                }
                              : a
                          )
                        }));
                        setNotice('Nova versão salva como rascunho.');
                        return true;
                      }}
                    />
                  </details>
                  <hr />
                  <ReviewQueue
                    reviews={[
                      ...(work.submission
                        ? [
                            {
                              submission: {
                                ...work.submission,
                                studentId: 'demo-student'
                              },
                              studentName: 'Aluno de demonstração',
                              configuration: (
                                work.submittedAssignment || selected
                              ).configuration,
                              feedback: work.feedback
                                ? {
                                    ...work.feedback,
                                    releasedAt: work.feedback.published
                                      ? 'demo-published'
                                      : null
                                  }
                                : null
                            }
                          ]
                        : []),
                      ...(work.extraReviews || [])
                    ]}
                    onSave={(studentId, body, scores) => {
                      const config = (work.submittedAssignment || selected)
                        .configuration;
                      const criteria = (scores || []).map((score, index) => ({
                        ...config.rubric[index],
                        ...score
                      }));
                      const feedback = {
                        body,
                        published: false,
                        assessment: {
                          criteria,
                          totalPoints:
                            criteria.reduce(
                              (sum, c) =>
                                sum + Math.round(c.awardedPoints * 100),
                              0
                            ) / 100,
                          maximumPoints: criteria.reduce(
                            (sum, c) => sum + c.maximumPoints,
                            0
                          )
                        }
                      };
                      if (!criteria.length) feedback.assessment = null;
                      if (studentId === 'demo-student')
                        saveWork(
                          selected.assignmentId,
                          { feedback },
                          'Revisão salva. Visível somente ao professor.'
                        );
                      else
                        saveWork(
                          selected.assignmentId,
                          {
                            extraReviews: work.extraReviews.map((r) =>
                              r.submission.studentId === studentId
                                ? { ...r, feedback }
                                : r
                            )
                          },
                          'Revisão privada salva.'
                        );
                      return true;
                    }}
                    onPublish={(studentId) => {
                      if (studentId === 'demo-student')
                        saveWork(
                          selected.assignmentId,
                          { feedback: { ...work.feedback, published: true } },
                          'Feedback publicado para o aluno.'
                        );
                      else
                        saveWork(
                          selected.assignmentId,
                          {
                            extraReviews: work.extraReviews.map((r) =>
                              r.submission.studentId === studentId
                                ? {
                                    ...r,
                                    feedback: {
                                      ...r.feedback,
                                      releasedAt: 'demo-published'
                                    }
                                  }
                                : r
                            )
                          },
                          'Feedback publicado.'
                        );
                    }}
                  />
                </>
              ) : (
                <StudentWork
                  inMemory
                  key={selected.assignmentId}
                  detail={{
                    assignment: work.submittedAssignment || selected,
                    draft: work.draft,
                    submission: work.submission,
                    feedback: work.feedback?.published ? work.feedback : null
                  }}
                  onDraft={(body, milestones) =>
                    saveWork(
                      selected.assignmentId,
                      { draft: { body, milestones } },
                      'Rascunho salvo nesta demonstração.'
                    )
                  }
                  onSubmit={(body) => {
                    if (!body.trim()) {
                      setNotice('Escreva sua solução antes de enviar.');
                      return;
                    }
                    if (selected.configuration.type === 'software_project') {
                      const delivery = JSON.parse(body);
                      if (
                        !/^https:\/\/(github\.com|gitlab\.com|bitbucket\.org)\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(
                          delivery.repositoryUrl
                        ) ||
                        !delivery.reference.trim()
                      ) {
                        setNotice(
                          'Informe um repositório HTTPS público válido e uma branch ou commit.'
                        );
                        return;
                      }
                    }
                    if (
                      window.confirm(
                        'Enviar esta solução para revisão? A entrega é única nesta atividade.'
                      )
                    )
                      saveWork(
                        selected.assignmentId,
                        {
                          submission: {
                            body,
                            assignmentVersion: selected.version
                          },
                          submittedAssignment: structuredClone(selected)
                        },
                        'Solução enviada para revisão.'
                      );
                  }}
                />
              )}
            </>
          ) : route.screen === 'home' ? (
            <>
              <EducationOverview
                teacher={teacher}
                pendingCount={
                  teacher
                    ? reviewCount
                    : available.filter(
                        (a) => !data.work[a.assignmentId]?.submission
                      ).length
                }
                onOpen={() => navigate(teacher ? 'reviews' : 'activities')}
              />
              <section className="edu-section">
                <h2>Próximas entregas</h2>
                {activityRows(upcoming)}
              </section>
              <section className="edu-section">
                <h2>Suas turmas</h2>
                <div className="edu-class-list">
                  {data.classrooms.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setClassId(c.id);
                        navigate('activities');
                      }}
                    >
                      <span className="kicker">Turma</span>
                      <strong>{c.name}</strong>
                      <span className="muted">
                        {c.students.length} participante ·{' '}
                        {
                          data.assignments.filter((a) => a.classroomId === c.id)
                            .length
                        }{' '}
                        atividades
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : route.screen === 'classes' ? (
            <div className="edu-class-list">
              {data.classrooms.map((c) => (
                <section key={c.id}>
                  <p className="kicker">Turma</p>
                  <h2>{c.name}</h2>
                  <ClassroomRoster
                    students={c.students.map((name, index) => ({
                      id: String(index),
                      name
                    }))}
                  />
                  <button
                    className="button secondary"
                    onClick={() => {
                      setClassId(c.id);
                      navigate('activities');
                    }}
                  >
                    Abrir atividades
                  </button>
                  <p className="muted">
                    O perfil de aluno fictício está vinculado a esta turma.
                  </p>
                </section>
              ))}
            </div>
          ) : (
            <>
              <div className="edu-toolbar">
                <label>
                  Buscar atividade
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Título da atividade"
                  />
                </label>
                <label>
                  Situação
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="all">Todas</option>
                    {[
                      'Rascunho',
                      teacher ? 'Publicada' : 'Para entregar',
                      'Aguardando correção',
                      'Feedback disponível'
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              {activityRows(visible)}
            </>
          )}
        </div>
      </EducationLayout>
      <dialog
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            close();
          }
        }}
        ref={dialog}
        className="edu-dialog"
        aria-labelledby="edu-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <header className="edu-heading">
          <h2 id="edu-dialog-title">
            {dialogType === 'class' ? 'Criar turma' : 'Criar atividade'}
          </h2>
          <button className="button quiet" onClick={close}>
            Fechar
          </button>
        </header>
        {dialogType === 'class' ? (
          <form
            className="connected-form"
            onInput={() => {
              dirty.current = true;
            }}
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(
                new FormData(e.currentTarget).get('name')
              ).trim();
              if (!name) return;
              setData((current) => ({
                ...current,
                classrooms: [
                  ...current.classrooms,
                  {
                    id: crypto.randomUUID(),
                    name,
                    students: [
                      'Aluno de demonstração',
                      'Marina · perfil fictício'
                    ]
                  }
                ]
              }));
              dirty.current = false;
              close();
              setNotice('Turma criada na demonstração.');
            }}
          >
            <label>
              Nome da turma
              <input name="name" required maxLength={160} />
            </label>
            <button className="button primary">Criar turma</button>
          </form>
        ) : (
          dialogType === 'assignment' && (
            <>
              <label className="edu-author-class">
                Turma da atividade
                <select
                  id="edu-author-class"
                  defaultValue={
                    classId === 'all' ? data.classrooms[0]?.id : classId
                  }
                >
                  {data.classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <AssignmentForm
                guided
                assignments={data.assignments}
                onDirty={() => {
                  dirty.current = true;
                }}
                onSave={async (values) => {
                  const id = crypto.randomUUID();
                  const classroomId =
                    document.getElementById('edu-author-class').value;
                  setData((current) => ({
                    ...current,
                    assignments: [
                      ...current.assignments,
                      {
                        ...values,
                        assignmentId: id,
                        classroomId,
                        version: 1,
                        publishedAt: null
                      }
                    ]
                  }));
                  dirty.current = false;
                  close();
                  setClassId('all');
                  navigate('activities', id);
                  setNotice(
                    'Rascunho salvo. Confira o conteúdo antes de publicar.'
                  );
                  return true;
                }}
              />
            </>
          )
        )}
      </dialog>
    </section>
  );
}
