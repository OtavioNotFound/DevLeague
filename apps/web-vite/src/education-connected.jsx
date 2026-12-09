import { StudentWorkspace } from './education-student.jsx';
import { ReviewQueue } from './education-review.jsx';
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
import { useAppSession } from './app-session.jsx';
import {
  AssignmentEditor,
  AssignmentBrief,
  StudentWork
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
export function SignIn({ auth, introduction = null }) {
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
        {signup ? 'Crie sua conta DevLeague' : 'Entrar no DevLeague'}
      </h2>
      <p>
        {introduction ||
          (signup
            ? 'Cadastre seu e-mail e uma senha. O vínculo com turmas e o papel de professor ou aluno dependem de autorização posterior.'
            : 'Uma conta para seus rascunhos pessoais e suas turmas. Entre para continuar.')}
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
                acesso a dados de outras pessoas. Suas turmas são
                vinculadas pela instituição.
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
  const { auth, session, loading, error } = useAppSession();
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
  if (!session) return <>{error && <p role="alert">{error}</p>}<SignIn auth={auth} /></>;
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
  const [organizationId, setOrganization] = useState(() => new URLSearchParams(location.search).get('organization') || ''),
    [classroomId, setClassroom] = useState(() => new URLSearchParams(location.search).get('classroom') || '');
  const [classData, setClassData] = useState(null),
    [assignmentId, setAssignment] = useState(() => new URLSearchParams(location.search).get('activity') || '');
  const [assignmentData, setAssignmentData] = useState(null),
    [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewError, setReviewError] = useState('');
  const [reviewsFor, setReviewsFor] = useState(null);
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
  useEffect(() => {
    if (!org) return;
    const url = new URL(location.href);
    url.searchParams.set('organization', org);
    if (cls) url.searchParams.set('classroom', cls); else url.searchParams.delete('classroom');
    history.replaceState(history.state, '', url);
  }, [org, cls]);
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
    const route = new URLSearchParams(location.search);
    setAssignment(route.get('classroom') === scope?.classroomId ? route.get('activity') || '' : '');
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
    assignments.find((a) => a.assignmentId === assignmentId) ?? (teacher ? assignments[0] : null);
  const aid = selected?.assignmentId;
  useEffect(() => {
    if (!classData) return;
    const url = new URL(location.href);
    if (aid) url.searchParams.set('activity', aid);
    else url.searchParams.delete('activity');
    history.replaceState(history.state, '', url);
  }, [aid, classData]);
  const assignmentScope = useMemo(
    () => (scope && aid ? { ...scope, assignmentId: aid } : null),
    [scope, aid]
  );
  const loadAssignment = useCallback(async () => {
    if (!assignmentScope) return;
    if (teacher) {
      setReviewLoading(true); setReviewError('');
      try { setReviews(await api.submissions(assignmentScope)); setReviewsFor(assignmentScope.assignmentId); }
      catch(error) { setReviewError(errorMessage(error)); setReviewsFor(assignmentScope.assignmentId); throw error; }
      finally { setReviewLoading(false); }
    } else setAssignmentData(await api.assignment(assignmentScope));
  }, [api, assignmentScope, teacher]);
  useEffect(() => {
    let active = true;
    setAssignmentData(null);
    setReviews([]);
    setReviewLoading(true); setReviewError('');
    if (!assignmentScope) return;
    (teacher
      ? api.submissions(assignmentScope)
      : api.assignment(assignmentScope)
    )
      .then((data) => {
        if (active && alive.current) {
          if (teacher) { setReviews(data); setReviewsFor(assignmentScope.assignmentId); setReviewLoading(false); }
          else setAssignmentData(data);
        }
      })
      .catch((e) => {
        if (active && alive.current) {
          setError(errorMessage(e));
          if(teacher) { setReviewError(errorMessage(e)); setReviewsFor(assignmentScope.assignmentId); setReviewLoading(false); }
        }
      });
    return () => { active = false; };
  }, [api, assignmentScope, teacher]);
  const mutate = (action, message) =>
    run(async () => {
      await action();
      await loadClass();
      await loadAssignment();
    }, message);
  const assignmentDetail = (reviewing = false) =>
    selected ? (
      <article className="assignment-detail" id="education-work">
        <h3>{selected.title}</h3>
        {teacher ? (
          <>
            <details open={!reviewing} className="assignment-context">
              <summary>Enunciado e configuração da atividade</summary>
              <AssignmentBrief assignment={selected} />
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
            </details>
            <h4 id="education-reviews">Entregas para revisão</h4>
            {!reviews.length && (
              <p className="muted">Nenhuma entrega recebida.</p>
            )}
            <ReviewQueue
              reviews={reviews.map((r) => ({
                ...r,
                configuration:
                  r.configuration ??
                  assignments.find(
                    (a) =>
                      a.assignmentId === aid &&
                      a.version === r.submission.assignmentVersion
                  )?.configuration
              }))}
              pending={pending}
              onSave={(studentId, body, scores) =>
                mutate(
                  () =>
                    api.saveFeedback(assignmentScope, studentId, body, scores),
                  'Rascunho de feedback salvo.'
                )
              }
              onPublish={(studentId) =>
                mutate(
                  () => api.publishFeedback(assignmentScope, studentId),
                  'Feedback publicado para o aluno.'
                )
              }
            />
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
        reviews={reviewsFor === aid ? reviews : []}
        reviewError={reviewsFor === aid ? reviewError : ''}
        reviewLoading={reviewLoading || reviewsFor !== aid}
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
          }, 'Dados atualizados.')
        }
        onCreateAssignment={(v) =>
          run(async () => {
            const a = await api.createAssignment(scope, v);
            await loadClass();
            setAssignment(a.assignmentId);
          }, 'Rascunho salvo.')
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
        {(view) => assignmentDetail(view === 'reviews')}
      </TeacherWorkspace>
    );
  return (
    <StudentWorkspace
      me={me}
      workspace={workspace}
      membership={membership}
      selectedClass={selectedClass}
      assignments={assignments}
      progress={Array.isArray(classData) ? classData : []}
      classReady={classData !== null}
      selectedId={aid}
      pending={pending}
      notice={notice}
      error={error}
      onOrganization={(value) => {
        setOrganization(value);
        setClassroom('');
      }}
      onClassroom={setClassroom}
      onAssignment={setAssignment}
      onRefresh={() =>
        run(async () => {
          await refreshWorkspace();
          await loadClass();
          await loadAssignment();
        }, 'Dados atualizados.')
      }
    >
      {assignmentDetail()}
    </StudentWorkspace>
  );
}
