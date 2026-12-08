import React, { useEffect, useRef, useState } from 'react';
import {
  AssignmentForm,
  AssignmentBrief,
  AssignmentEditor,
  StudentWork,
  Delivery,
  Grade
} from './education-assignment.jsx';
import './education-product.css';

const destinations = [
  ['home', 'Início'],
  ['classes', 'Turmas'],
  ['activities', 'Atividades'],
  ['reviews', 'Correções']
];
const rubric = [
  {
    name: 'Clareza da solução',
    maximumPoints: 10,
    description: 'Organização e atendimento ao enunciado.'
  }
];
const configuration = {
  type: 'coding_exercise',
  language: 'javascript',
  description: 'Pratique transformações de dados com JavaScript.',
  starterCode: '// Escreva sua solução aqui\n',
  examples: '[2, 4, 6] → 12',
  expectedBehavior: 'Retorne a soma dos valores.',
  requirements: '',
  technologies: '',
  deliverables: '',
  milestones: [],
  rubric,
  deadline: '2026-12-16T21:00:00Z'
};
function initialData() {
  const data = {
    classrooms: [
      {
        id: 'class-1',
        name: 'Fundamentos de programação',
        students: ['Aluno de demonstração']
      }
    ],
    assignments: [
      {
        assignmentId: 'exercise-1',
        classroomId: 'class-1',
        title: 'Transformando listas em resultados',
        instructions:
          'Crie uma função que receba uma lista de números e retorne sua soma. Explique sua escolha de implementação.',
        configuration,
        version: 1,
        publishedAt: '2026-12-08T12:00:00Z'
      },
      {
        assignmentId: 'project-1',
        classroomId: 'class-1',
        title: 'Uma biblioteca para a comunidade',
        instructions:
          'Desenvolva uma aplicação de catálogo de livros. Registre as decisões no README e entregue a referência do repositório.',
        version: 1,
        publishedAt: '2026-12-08T12:00:00Z',
        configuration: {
          ...configuration,
          type: 'software_project',
          language: 'plaintext',
          description: 'Do planejamento à entrega de uma aplicação completa.',
          requirements: 'Cadastrar livros e pesquisar por título.',
          technologies: 'JavaScript, React e CSS',
          deliverables: 'Repositório público, README e aplicação funcional.',
          milestones: [
            {
              name: 'Protótipo navegável',
              description: 'Fluxos de cadastro e busca.',
              deadline: null
            }
          ]
        }
      }
    ],
    work: {
      'exercise-1': {
        submission: {
          body: 'function soma(valores) { return valores.reduce((total, valor) => total + valor, 0); }',
          assignmentVersion: 1
        }
      }
    }
  };
  data.work['exercise-1'].submittedAssignment = structuredClone(
    data.assignments[0]
  );
  return data;
}
function readLocation() {
  const params = new URLSearchParams(location.search);
  const screen = params.get('educationView');
  return {
    screen: destinations.some(([id]) => id === screen) ? screen : 'home',
    id: params.get('activity')
  };
}
function Review({ assignment, work, onSave, onPublish }) {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const feedback = work.feedback;
  if (!work.submission)
    return (
      <p className="edu-empty">
        Aguardando a primeira entrega desta atividade.
      </p>
    );
  return (
    <div className="edu-review">
      <section>
        <p className="kicker">
          Aluno de demonstração · versão {work.submission.assignmentVersion}
        </p>
        <h3>Solução entregue</h3>
        <Delivery
          body={work.submission.body}
          project={assignment.configuration.type === 'software_project'}
        />
      </section>
      <section>
        <h3>
          {feedback?.published ? 'Avaliação publicada' : 'Revisão privada'}
        </h3>
        <p className="muted">
          O aluno recebe a nota e o comentário após a publicação.
        </p>
        {feedback?.published ? (
          <>
            <p>{feedback.body}</p>
            <Grade assessment={feedback.assessment} />
          </>
        ) : (
          <form
            className="connected-form"
            onInput={() => setSaved(false)}
            onSubmit={(e) => {
              e.preventDefault();
              const values = new FormData(e.currentTarget);
              const criteria = assignment.configuration.rubric.map(
                (criterion, index) => ({
                  ...criterion,
                  awardedPoints: Number(values.get('score-' + index)),
                  feedback: ''
                })
              );
              if (
                criteria.some(
                  (c) =>
                    !Number.isFinite(c.awardedPoints) ||
                    c.awardedPoints < 0 ||
                    c.awardedPoints > c.maximumPoints ||
                    Math.abs(
                      c.awardedPoints * 100 - Math.round(c.awardedPoints * 100)
                    ) > 0.000001
                )
              ) {
                setError(
                  'Confira os limites de cada critério e use até duas casas decimais.'
                );
                return;
              }
              onSave({
                body: String(values.get('feedback')),
                assessment: {
                  criteria,
                  totalPoints:
                    criteria.reduce(
                      (sum, c) => sum + Math.round(c.awardedPoints * 100),
                      0
                    ) / 100,
                  maximumPoints: criteria.reduce(
                    (sum, c) => sum + c.maximumPoints,
                    0
                  )
                },
                published: false
              });
              setSaved(true);
              setError('');
            }}
          >
            {assignment.configuration.rubric.map((criterion, index) => (
              <label key={criterion.name}>
                {criterion.name} · até {criterion.maximumPoints} pontos
                <input
                  name={'score-' + index}
                  type="number"
                  min="0"
                  max={criterion.maximumPoints}
                  step="0.01"
                  required
                  defaultValue={
                    feedback?.assessment?.criteria[index]?.awardedPoints ?? ''
                  }
                />
                <span className="muted">{criterion.description}</span>
              </label>
            ))}
            <label>
              Feedback para o aluno
              <textarea
                name="feedback"
                required
                maxLength={10000}
                defaultValue={feedback?.body || ''}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <div className="actions">
              <button className="button secondary">
                Salvar revisão privada
              </button>
              <button
                type="button"
                className="button primary"
                disabled={!saved}
                onClick={onPublish}
              >
                Publicar feedback
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
export function EducationDemo() {
  const [data, setData] = useState(initialData);
  const [route, setRoute] = useState(readLocation);
  const [role, setRole] = useState('teacher');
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
    if (work?.feedback?.published) return 'Concluída';
    if (work?.submission) return 'Aguardando correção';
    return 'Publicada';
  }
  const available = data.assignments.filter(
    (a) =>
      (teacher || a.publishedAt || data.work[a.assignmentId]?.submission) &&
      (classId === 'all' || a.classroomId === classId)
  );
  const reviews = available.filter(
    (a) =>
      data.work[a.assignmentId]?.submission &&
      !data.work[a.assignmentId]?.feedback?.published
  );
  const selected = available.find((a) => a.assignmentId === route.id);
  const visible = available.filter(
    (a) =>
      a.title
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR')) &&
      (filter === 'all' || status(a) === filter) &&
      (route.screen !== 'reviews' || data.work[a.assignmentId]?.submission)
  );
  const work = data.work[selected?.assignmentId] || {};
  const title =
    destinations.find(([id]) => id === route.screen)?.[1] || 'Início';
  const upcoming = available
    .filter((a) => a.publishedAt && a.configuration.deadline)
    .sort(
      (a, b) =>
        new Date(a.configuration.deadline) - new Date(b.configuration.deadline)
    );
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
                {status(a)} <span aria-hidden="true">↗</span>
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
              setRole('teacher');
              navigate('home');
            }}
          >
            Professor
          </button>
          <button
            aria-pressed={!teacher}
            onClick={() => {
              setRole('student');
              navigate('home');
            }}
          >
            Aluno
          </button>
        </div>
      </div>
      <div className="edu-layout">
        <aside className="edu-sidebar">
          <p className="kicker">Education</p>
          <p className="edu-person">
            {teacher ? 'Espaço do professor' : 'Meu aprendizado'}
          </p>
          <nav aria-label="Navegação de Education">
            {destinations
              .filter(([id]) => teacher || id !== 'reviews')
              .map(([id, label]) => (
                <a
                  key={id}
                  href={'?educationView=' + id + '&mode=preview'}
                  aria-current={route.screen === id ? 'page' : undefined}
                  onClick={(e) => {
                    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
                      return;
                    e.preventDefault();
                    navigate(id);
                  }}
                >
                  {label}
                  {id === 'reviews' && reviews.length > 0 && (
                    <span>{reviews.length}</span>
                  )}
                </a>
              ))}
          </nav>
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
                    : 'Suas atividades, entregas e conquistas em um só lugar.'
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
                  <hr />
                  <Review
                    key={selected.assignmentId}
                    assignment={work.submittedAssignment || selected}
                    work={work}
                    onSave={(feedback) =>
                      saveWork(
                        selected.assignmentId,
                        { feedback },
                        'Revisão salva. Visível somente ao professor.'
                      )
                    }
                    onPublish={() =>
                      saveWork(
                        selected.assignmentId,
                        { feedback: { ...work.feedback, published: true } },
                        'Feedback publicado para o aluno.'
                      )
                    }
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
              <section className="edu-focus">
                <div>
                  <p className="kicker">
                    {teacher ? 'Para sua atenção' : 'Seu percurso'}
                  </p>
                  <h2>
                    {teacher
                      ? reviews.length +
                        (reviews.length === 1
                          ? ' entrega para revisar'
                          : ' entregas para revisar')
                      : available.filter(
                          (a) => !data.work[a.assignmentId]?.submission
                        ).length + ' atividades para explorar'}
                  </h2>
                  <p className="muted">
                    {teacher
                      ? 'Uma devolutiva clara ajuda o aluno a dar o próximo passo.'
                      : 'Abra o enunciado, salve seu progresso e envie quando estiver pronto.'}
                  </p>
                </div>
                <button
                  className="button secondary"
                  onClick={() => navigate(teacher ? 'reviews' : 'activities')}
                >
                  {teacher ? 'Abrir correções' : 'Ver atividades'}{' '}
                  <span aria-hidden="true">→</span>
                </button>
              </section>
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
                  <p className="muted">{c.students.join(', ')}</p>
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
                      'Publicada',
                      'Aguardando correção',
                      'Concluída'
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
      </div>
      <dialog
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
                    students: ['Aluno de demonstração']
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
