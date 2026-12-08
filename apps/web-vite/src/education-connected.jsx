import { TeacherWorkspace } from './teacher-workspace.jsx';
import { AccountSetup } from './account-setup.jsx';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { createEducationApi, errorMessage } from './education-api.js';
import { getAuthClient } from './session.js';
import {
  AssignmentEditor,
  AssignmentForm,
  AssignmentBrief,
  StudentWork,
  Delivery,
  Grade
} from './education-assignment.jsx';

export function ActionForm({ fields, submit, onSave, disabled = false }) {
  const form = useRef(null);
  return (
    <form
      className="connected-form"
      ref={form}
      onSubmit={async (e) => {
        e.preventDefault();
        const values = Object.fromEntries(new FormData(e.currentTarget));
        if (await onSave(values)) form.current?.reset();
      }}
    >
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          {f.multiline ? (
            <textarea
              name={f.name}
              rows={4}
              required
              maxLength={f.maxLength ?? 10000}
              disabled={disabled}
            />
          ) : (
            <input
              name={f.name}
              type={f.type ?? 'text'}
              required
              maxLength={f.maxLength ?? 160}
              autoComplete={f.autoComplete ?? 'off'}
              disabled={disabled}
            />
          )}
        </label>
      ))}
      <button className="button secondary" disabled={disabled}>
        {submit}
      </button>
    </form>
  );
}
function SignIn({ auth }) {
  const [mode, setMode] = useState('signin'),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false);
  const signup = mode === 'signup';
  const fixture = import.meta.env.VITE_AUTH_FIXTURE_MODE === 'true';
  return (
    <section className="auth-panel" aria-labelledby="signin-title">
      <div className="actions" role="group" aria-label="Acesso à conta">
        <button
          type="button"
          className={`button ${!signup ? 'primary' : 'quiet'}`}
          aria-pressed={!signup}
          disabled={busy}
          onClick={() => {
            setMode('signin');
            setError('');
            setNotice('');
          }}
        >
          Já tenho conta
        </button>
        <button
          type="button"
          className={`button ${signup ? 'primary' : 'quiet'}`}
          aria-pressed={signup}
          disabled={busy}
          onClick={() => {
            setMode('signup');
            setError('');
            setNotice('');
          }}
        >
          Criar conta
        </button>
      </div>
      <h2 id="signin-title" style={{ marginTop: 24 }}>
        {signup ? 'Crie sua conta DevLeague' : 'Entrar no ambiente'}
      </h2>
      <p>
        {signup
          ? 'Cadastre seu e-mail e uma senha. O vínculo com turmas e o papel de professor ou aluno dependem de autorização posterior.'
          : 'Use sua conta de professor ou aluno adulto do piloto. O vínculo é conferido pelo servidor.'}
      </p>
      {signup && fixture ? (
        <p className="preview-note">
          Este ambiente usa identidades sintéticas. O cadastro real está
          disponível no ambiente conectado ao Supabase, não nesta demonstração.
        </p>
      ) : (
        <form
          key={mode}
          className="connected-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const form = e.currentTarget,
              v = new FormData(form),
              email = String(v.get('email')).trim(),
              password = String(v.get('password'));
            setError('');
            setNotice('');
            if (
              signup &&
              (password.length < 8 || password !== v.get('confirmation'))
            ) {
              setError('Use pelo menos 8 caracteres e confirme a mesma senha.');
              return;
            }
            if (signup && v.get('over18') !== 'on') {
              setError(
                'O piloto está disponível apenas para adultos com 18 anos ou mais.'
              );
              return;
            }
            setBusy(true);
            try {
              const result = signup
                ? await auth.auth.signUp({
                    email,
                    password,
                    options: {
                      data: { desired_username: String(v.get('username')) }
                    }
                  })
                : await auth.auth.signInWithPassword({ email, password });
              if (result.error) {
                setError(
                  signup
                    ? 'Não foi possível solicitar o cadastro. Confira os dados ou tente novamente mais tarde.'
                    : 'Não foi possível entrar. Confira a conta e a conexão com o ambiente.'
                );
              } else {
                form.reset();
                if (signup)
                  setNotice(
                    result.data.session
                      ? 'Conta autenticada. O perfil e o vínculo no DevLeague ainda precisam ser concluídos.'
                      : 'Confira seu e-mail para confirmar o cadastro. Depois, volte aqui e entre. Se já possui conta, use Entrar.'
                  );
              }
            } catch {
              setError(
                'O serviço de autenticação está indisponível. Tente novamente.'
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {signup && (
            <label>
              Nome de usuário
              <input
                name="username"
                autoComplete="username"
                required
                pattern="[A-Za-z0-9_]{3,24}"
                minLength={3}
                maxLength={24}
              />
            </label>
          )}
          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={busy}
            />
          </label>
          <label>
            Senha
            <input
              name="password"
              type="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={signup ? 8 : undefined}
              required
              disabled={busy}
            />
          </label>
          {signup && (
            <>
              <label>
                Confirmar senha
                <input
                  name="confirmation"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  disabled={busy}
                />
              </label>
              <label className="signup-adult">
                <input name="over18" type="checkbox" required disabled={busy} />
                Declaro ter 18 anos ou mais.
              </label>
              <p className="muted">
                A criação da conta não concede papel de professor, matrícula ou
                acesso a dados de outras pessoas. A senha é enviada diretamente
                ao Supabase Auth.
              </p>
            </>
          )}
          <button className="button primary" disabled={busy}>
            {busy
              ? signup
                ? 'Criando conta…'
                : 'Entrando…'
              : signup
                ? 'Cadastrar'
                : 'Entrar'}
          </button>
        </form>
      )}
      <p role="alert" className="error">
        {error}
      </p>
      <p role="status">{notice}</p>
      {fixture && (
        <p className="muted">
          Piloto sintético local. Use somente as contas de teste fornecidas.
        </p>
      )}
    </section>
  );
}

export function AuthenticatedArea({ render }) {
  const [auth] = useState(() => {
    try {
      return getAuthClient();
    } catch {
      return null;
    }
  });
  const [session, setSession] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    let active = true;
    auth.auth
      .getSession()
      .then(({ data, error }) => {
        if (active) {
          setSession(error ? null : data.session);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    const {
      data: { subscription }
    } = auth.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [auth]);
  if (!auth)
    return (
      <section className="auth-panel">
        <h2>Conexão ainda não configurada</h2>
        <p>
          Configure a URL pública do Supabase e sua chave publishable no
          ambiente Vite. A prévia separada continua disponível.
        </p>
        <p className="muted">
          Nenhuma autenticação ou persistência está sendo simulada nesta área.
        </p>
      </section>
    );
  if (loading) return <p role="status">Restaurando a sessão…</p>;
  if (!session) return <SignIn auth={auth} />;
  return (
    <>
      {import.meta.env.VITE_AUTH_FIXTURE_MODE === 'true' && (
        <p className="preview-note">
          Emissor local de teste · identidades sintéticas. Não usa Supabase
          hospedado.
        </p>
      )}
      <AccountSetup key={session.user.id} auth={auth} user={session.user}>
        {render(auth, session.user.id)}
      </AccountSetup>
    </>
  );
}

export function ConnectedEducation() {
  return (
    <AuthenticatedArea
      render={(auth, id) => <RemoteWorkspace key={id} auth={auth} />}
    />
  );
}

function RemoteWorkspace({ auth }) {
  const api = useMemo(
    () =>
      createEducationApi({
        baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
        getToken: async () =>
          (await auth.auth.getSession()).data.session?.access_token
      }),
    [auth]
  );
  const [workspace, setWorkspace] = useState(null),
    [me, setMe] = useState(null);
  const [organizationId, setOrganization] = useState(''),
    [classroomId, setClassroom] = useState('');
  const [classData, setClassData] = useState(null),
    [assignmentId, setAssignment] = useState('');
  const [assignmentData, setAssignmentData] = useState(null),
    [reviews, setReviews] = useState([]);
  const [pending, setPending] = useState(false),
    [notice, setNotice] = useState(''),
    [error, setError] = useState('');
  const busy = useRef(false),
    alive = useRef(true),
    generation = useRef(0);
  useEffect(
    () => () => {
      alive.current = false;
      generation.current++;
    },
    []
  );
  const run = useCallback(async (action, message = '') => {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setError('');
    setNotice('');
    try {
      await action();
      if (alive.current) setNotice(message);
      return true;
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
      return false;
    } finally {
      busy.current = false;
      if (alive.current) setPending(false);
    }
  }, []);
  const refreshWorkspace = useCallback(async () => {
    const [identity, data] = await Promise.all([api.me(), api.workspace()]);
    if (alive.current) {
      setMe(identity);
      setWorkspace(data);
    }
  }, [api]);
  useEffect(() => {
    run(refreshWorkspace);
  }, [run, refreshWorkspace]);
  const membership =
    workspace?.memberships.find((m) => m.organizationId === organizationId) ??
    workspace?.memberships[0];
  const selectedClass =
    membership?.classrooms.find((c) => c.classroomId === classroomId) ??
    membership?.classrooms[0];
  const org = membership?.organizationId,
    cls = selectedClass?.classroomId,
    role = membership?.role;
  const scope = useMemo(
    () => (org && cls ? { organizationId: org, classroomId: cls } : null),
    [org, cls]
  );
  const teacher = role === 'TEACHER';
  const loadClass = useCallback(async () => {
    if (!scope) return;
    const data = teacher
      ? await api.classroom(scope)
      : await api.progress(scope);
    if (alive.current) setClassData(data);
  }, [api, scope, teacher]);
  useEffect(() => {
    const n = ++generation.current;
    setClassData(null);
    setAssignment('');
    setAssignmentData(null);
    setReviews([]);
    if (!scope) return;
    // Read requests are cancelled logically on scope change, independently from mutations.
    setPending(true);
    (teacher ? api.classroom(scope) : api.progress(scope))
      .then((data) => {
        if (alive.current && n === generation.current) setClassData(data);
      })
      .catch((e) => {
        if (alive.current && n === generation.current)
          setError(errorMessage(e));
      })
      .finally(() => {
        if (alive.current && n === generation.current) setPending(false);
      });
  }, [api, scope, teacher]);
  const assignments = teacher
    ? (classData?.assignments ?? [])
    : (classData ?? []).map((a) => ({
        assignmentId: a.assignmentId,
        title: a.title,
        configuration: a.configuration,
        version: a.publishedVersion,
        publishedAt: a.publishedAt
      }));
  const selected =
    assignments.find((a) => a.assignmentId === assignmentId) ?? assignments[0];
  const aid = selected?.assignmentId;
  const assignmentScope = useMemo(
    () => (scope && aid ? { ...scope, assignmentId: aid } : null),
    [scope, aid]
  );
  const loadAssignment = useCallback(async () => {
    if (!assignmentScope) return;
    if (teacher) setReviews(await api.submissions(assignmentScope));
    else setAssignmentData(await api.assignment(assignmentScope));
  }, [api, assignmentScope, teacher]);
  useEffect(() => {
    let active = true;
    setAssignmentData(null);
    setReviews([]);
    if (!assignmentScope) return;
    (teacher
      ? api.submissions(assignmentScope)
      : api.assignment(assignmentScope)
    )
      .then((data) => {
        if (active && alive.current) {
          if (teacher) setReviews(data);
          else setAssignmentData(data);
        }
      })
      .catch((e) => {
        if (active && alive.current) setError(errorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [api, assignmentScope, teacher]);
  const mutate = (action, message) =>
    run(async () => {
      await action();
      await loadClass();
      await loadAssignment();
    }, message);
  const assignmentDetail = selected ? (
    <article className="assignment-detail" id="education-work">
      <h3>{selected.title}</h3>
      {teacher && <AssignmentBrief assignment={selected} />}
      {teacher ? (
        <>
          <p className="instruction-text">{selected.instructions}</p>
          {!selected.publishedAt && (
            <button
              className="button primary"
              disabled={pending}
              onClick={() =>
                mutate(
                  () => api.publish(assignmentScope, selected.version),
                  'Atividade publicada para os alunos matriculados.'
                )
              }
            >
              Publicar atividade
            </button>
          )}
          <AssignmentEditor
            key={selected.assignmentId + selected.version}
            assignment={selected}
            pending={pending}
            onSave={(content) =>
              mutate(
                () =>
                  api.saveAssignmentDraft(
                    assignmentScope,
                    selected.publishedAt
                      ? selected.version + 1
                      : selected.version,
                    content
                  ),
                'Versão em rascunho salva.'
              )
            }
          />
          <h4 id="education-reviews">Entregas para revisão</h4>
          {!reviews.length && (
            <p className="muted">Nenhuma entrega recebida.</p>
          )}
          {reviews.map((r) => (
            <Review
              key={r.submission.studentId + String(r.feedback?.releasedAt)}
              review={r}
              configuration={
                r.configuration ??
                assignments.find(
                  (a) =>
                    a.assignmentId === aid &&
                    a.version === r.submission.assignmentVersion
                )?.configuration
              }
              pending={pending}
              onSave={(body, scores) =>
                mutate(
                  () =>
                    api.saveFeedback(
                      assignmentScope,
                      r.submission.studentId,
                      body,
                      scores
                    ),
                  'Rascunho de feedback salvo.'
                )
              }
              onPublish={() =>
                mutate(
                  () =>
                    api.publishFeedback(
                      assignmentScope,
                      r.submission.studentId
                    ),
                  'Feedback publicado para o aluno.'
                )
              }
            />
          ))}
        </>
      ) : assignmentData ? (
        <StudentWork
          key={aid}
          detail={assignmentData}
          pending={pending}
          onDraft={(body, milestones) =>
            mutate(
              () =>
                api.saveStudentDraft(
                  assignmentScope,
                  assignmentData.assignment.version,
                  body,
                  milestones
                ),
              'Rascunho e progresso salvos.'
            )
          }
          onSubmit={(body) =>
            mutate(
              () =>
                api.submit(
                  assignmentScope,
                  assignmentData.assignment.version,
                  body
                ),
              'Solução recebida e persistida.'
            )
          }
        />
      ) : (
        <p role="status">Carregando a atividade…</p>
      )}
    </article>
  ) : null;
  if (teacher)
    return (
      <TeacherWorkspace
        me={me}
        workspace={workspace}
        membership={membership}
        selectedClass={selectedClass}
        classData={classData}
        assignments={assignments}
        selectedId={aid}
        pending={pending}
        notice={notice}
        error={error}
        onOrganization={(value) => {
          setOrganization(value);
          setClassroom('');
          setError('');
        }}
        onClassroom={(value) => {
          setClassroom(value);
          setError('');
        }}
        onSelectAssignment={(value) => {
          setAssignment(value);
          setError('');
        }}
        onRefresh={() =>
          run(async () => {
            await refreshWorkspace();
            await loadClass();
            await loadAssignment();
          }, 'Dados atualizados da API.')
        }
        onSignOut={() =>
          run(async () => {
            const { error } = await auth.auth.signOut({ scope: 'local' });
            if (error) throw error;
          }, 'Sessão encerrada.')
        }
        onCreateAssignment={(v) =>
          run(async () => {
            const a = await api.createAssignment(scope, v);
            await loadClass();
            setAssignment(a.assignmentId);
          }, 'Rascunho salvo na API.')
        }
        classroomForm={
          <ActionForm
            submit="Criar turma"
            disabled={pending}
            fields={[{ name: 'name', label: 'Nome da turma' }]}
            onSave={(v) =>
              run(async () => {
                const c = await api.createClassroom(org, v.name);
                await refreshWorkspace();
                setClassroom(c.classroomId);
              }, 'Turma criada e persistida.')
            }
          />
        }
        enrollmentForm={
          <ActionForm
            submit="Matricular aluno"
            disabled={pending}
            fields={[
              { name: 'studentId', label: 'ID do aluno', maxLength: 36 }
            ]}
            onSave={(v) =>
              mutate(
                () => api.enroll(scope, v.studentId),
                'Matrícula registrada.'
              )
            }
          />
        }
      >
        {assignmentDetail}
      </TeacherWorkspace>
    );
  return (
    <div aria-busy={pending}>
      <header className="workspace-bar">
        <div>
          <strong>{me?.username ?? 'Conta do piloto'}</strong>
          <p className="muted">
            Seu ID para matrícula: <code>{me?.id}</code>
          </p>
        </div>
        <div className="actions">
          <button
            className="button secondary"
            disabled={pending}
            onClick={() =>
              run(async () => {
                await refreshWorkspace();
                await loadClass();
                await loadAssignment();
              }, 'Dados atualizados da API.')
            }
          >
            Atualizar dados
          </button>
          <button
            className="button quiet"
            disabled={pending}
            onClick={() =>
              run(async () => {
                const { error } = await auth.auth.signOut({ scope: 'local' });
                if (error) throw error;
              }, 'Sessão encerrada.')
            }
          >
            Sair
          </button>
        </div>
      </header>
      <p role="status" className="status">
        {pending ? 'Consultando a API…' : notice}
      </p>
      <p role="alert" className="connected-error">
        {error}
      </p>
      {workspace && !membership && (
        <section className="auth-panel">
          <h2>Nenhum vínculo disponível</h2>
          <p>
            Seu cadastro está autenticado. O operador do piloto precisa vincular
            sua conta a uma organização como professor ou aluno.
          </p>
        </section>
      )}
      {membership && (
        <>
          <nav className="education-nav" aria-label="Navegação de Education">
            <a href="#education-overview">Visão geral</a>
            <a href="#education-classrooms">
              {teacher ? 'Turmas' : 'Minhas turmas'}
            </a>
            <a href="#education-assignments">Atividades e exercícios</a>
            <a href="#education-work">
              {teacher
                ? 'Entregas e feedback'
                : 'Projetos, entregas e feedback'}
            </a>
          </nav>
          <label id="education-overview" className="organization-select">
            Organização
            <select
              value={membership.organizationId}
              disabled={pending}
              onChange={(e) => {
                setOrganization(e.target.value);
                setClassroom('');
                setError('');
              }}
            >
              {workspace.memberships.map((m) => (
                <option key={m.organizationId} value={m.organizationId}>
                  {m.name} · {m.role === 'TEACHER' ? 'Professor' : 'Aluno'}
                </option>
              ))}
            </select>
          </label>
          <div className="workspace">
            <aside className="classroom-index" id="education-classrooms">
              <h2>Turmas</h2>
              {teacher && (
                <ActionForm
                  submit="Criar turma"
                  disabled={pending}
                  fields={[{ name: 'name', label: 'Nome da turma' }]}
                  onSave={(v) =>
                    run(async () => {
                      const c = await api.createClassroom(org, v.name);
                      await refreshWorkspace();
                      setClassroom(c.classroomId);
                    }, 'Turma criada e persistida.')
                  }
                />
              )}
              {membership.classrooms.length ? (
                <ul className="index-list">
                  {membership.classrooms.map((c) => (
                    <li key={c.classroomId}>
                      <button
                        disabled={pending}
                        aria-current={
                          cls === c.classroomId ? 'true' : undefined
                        }
                        onClick={() => {
                          setClassroom(c.classroomId);
                          setError('');
                        }}
                      >
                        {c.name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">
                  {teacher
                    ? 'Crie sua primeira turma.'
                    : 'Aguardando matrícula pelo professor.'}
                </p>
              )}
            </aside>
            <section className="workspace-content">
              {scope && (
                <>
                  <h2>{selectedClass.name}</h2>
                  <p className="kicker">
                    {teacher ? 'Professor responsável' : 'Aluno matriculado'} ·
                    dados da API
                  </p>
                  {teacher && (
                    <details>
                      <summary>Matricular aluno</summary>
                      <p className="muted">
                        O aluno deve ter cadastro e vínculo STUDENT nesta
                        organização.
                      </p>
                      <ActionForm
                        submit="Matricular aluno"
                        disabled={pending}
                        fields={[
                          {
                            name: 'studentId',
                            label: 'ID do aluno',
                            maxLength: 36
                          }
                        ]}
                        onSave={(v) =>
                          mutate(
                            () => api.enroll(scope, v.studentId),
                            'Matrícula registrada.'
                          )
                        }
                      />
                      <p>
                        {classData?.enrollments?.length ?? 0} matrícula(s) nesta
                        turma.
                      </p>
                    </details>
                  )}
                  {teacher && (
                    <details>
                      <summary>Criar atividade</summary>
                      <AssignmentForm
                        pending={pending}
                        assignments={assignments}
                        onSave={(v) =>
                          run(async () => {
                            const a = await api.createAssignment(scope, v);
                            await loadClass();
                            setAssignment(a.assignmentId);
                          }, 'Rascunho salvo na API.')
                        }
                      />
                    </details>
                  )}
                  {teacher && classData?.projectProgress?.length > 0 && (
                    <details>
                      <summary>Progresso dos projetos</summary>
                      <p className="muted">
                        Conclusão declarada pelo aluno; não verificada pelo
                        professor.
                      </p>
                      {classData.projectProgress.map((p) => (
                        <section key={p.studentId + p.assignmentId + p.version}>
                          <h4>
                            Aluno {p.studentId} · versão {p.version}
                          </h4>
                          <ul>
                            {p.milestones.map((m, i) => (
                              <li key={i}>
                                Marco {i + 1}:{' '}
                                {m.completed
                                  ? 'Declarado concluído'
                                  : 'Pendente'}{' '}
                                — {m.reference}
                              </li>
                            ))}
                          </ul>
                        </section>
                      ))}
                    </details>
                  )}
                  <details>
                    <summary>Biblioteca de exercícios da turma</summary>
                    {assignments
                      .filter(
                        (a) => a.configuration?.type !== 'software_project'
                      )
                      .map((a) => (
                        <button
                          type="button"
                          className="button quiet"
                          key={a.assignmentId}
                          onClick={() => setAssignment(a.assignmentId)}
                        >
                          {a.title}
                        </button>
                      ))}
                  </details>
                  <h3 id="education-assignments">Atividades</h3>
                  {!assignments.length && (
                    <p className="muted">
                      {teacher
                        ? 'Nenhuma atividade criada.'
                        : 'Aguardando uma atividade publicada.'}
                    </p>
                  )}
                  <ul className="assignment-list">
                    {assignments.map((a) => (
                      <li key={a.assignmentId}>
                        <button
                          disabled={pending}
                          aria-current={
                            aid === a.assignmentId ? 'true' : undefined
                          }
                          onClick={() => {
                            setAssignment(a.assignmentId);
                            setError('');
                          }}
                        >
                          <strong>{a.title}</strong>
                          <span>
                            {a.configuration?.type === 'software_project'
                              ? 'Projeto'
                              : 'Exercício'}{' '}
                            · {a.publishedAt ? 'Publicada' : 'Rascunho'} ·
                            versão {a.version}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {selected && assignmentDetail}
                  {!teacher && (
                    <section>
                      <h3>Seu progresso</h3>
                      <ul className="scope-list">
                        {(classData ?? []).map((a) => (
                          <li key={a.assignmentId}>
                            <strong>{a.title}</strong> —{' '}
                            {a.feedbackReleasedAt
                              ? 'Feedback disponível'
                              : a.submittedAt
                                ? 'Entregue · aguardando revisão'
                                : 'Aguardando entrega'}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
function Review({ review, configuration, pending, onSave, onPublish }) {
  const [body, setBody] = useState(review.feedback?.body ?? '');
  const [scores, setScores] = useState(
    configuration?.rubric?.map((_, i) => ({
      awardedPoints:
        review.feedback?.assessment?.criteria?.[i]?.awardedPoints ?? 0,
      feedback: review.feedback?.assessment?.criteria?.[i]?.feedback ?? ''
    })) || []
  );
  return (
    <section className="submission-review">
      <h4>
        Aluno <code>{review.submission.studentId}</code>
      </h4>
      <Delivery
        body={review.submission.body}
        project={configuration?.type === 'software_project'}
      />
      {review.feedback?.releasedAt ? (
        <>
          <p className="status">Feedback publicado</p>
          <p className="instruction-text">{review.feedback.body}</p>
          <Grade assessment={review.feedback.assessment} />
        </>
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (body.trim()) onSave(body, scores.length ? scores : undefined);
            }}
          >
            {configuration?.rubric?.map((c, i) => (
              <fieldset key={c.name}>
                <legend>
                  {c.name} — máximo {c.maximumPoints}
                </legend>
                <p>{c.description}</p>
                <label>
                  Pontos — {c.name}
                  <input
                    type="number"
                    min="0"
                    max={c.maximumPoints}
                    step="0.01"
                    required
                    value={scores[i]?.awardedPoints ?? 0}
                    onChange={(e) =>
                      setScores((ss) =>
                        ss.map((x, j) =>
                          i === j
                            ? { ...x, awardedPoints: Number(e.target.value) }
                            : x
                        )
                      )
                    }
                  />
                </label>
                <label>
                  Comentário — {c.name}
                  <input
                    value={scores[i]?.feedback || ''}
                    maxLength={2000}
                    onChange={(e) =>
                      setScores((ss) =>
                        ss.map((x, j) =>
                          i === j ? { ...x, feedback: e.target.value } : x
                        )
                      )
                    }
                  />
                </label>
              </fieldset>
            ))}
            <label>
              Feedback manual
              <textarea
                value={body}
                maxLength={10000}
                rows={4}
                onChange={(e) => setBody(e.target.value)}
                required
                disabled={pending}
              />
            </label>
            <button
              className="button secondary"
              disabled={pending || !body.trim()}
            >
              Salvar feedback
            </button>
          </form>
          <button
            className="button primary"
            disabled={
              pending ||
              !review.feedback ||
              body !== review.feedback.body ||
              (scores.length > 0 &&
                JSON.stringify(scores) !==
                  JSON.stringify(
                    review.feedback?.assessment?.criteria?.map((c) => ({
                      awardedPoints: c.awardedPoints,
                      feedback: c.feedback
                    }))
                  ))
            }
            onClick={onPublish}
          >
            Publicar feedback
          </button>
        </>
      )}
    </section>
  );
}
