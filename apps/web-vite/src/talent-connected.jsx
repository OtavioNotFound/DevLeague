import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { AuthenticatedArea, ActionForm } from './education-connected.jsx';
import { createTalentApi } from './talent-api.js';
import { errorMessage } from './education-api.js';
import { CodeEditor } from './code-editor.jsx';
export function ConnectedTalent() {
  return (
    <AuthenticatedArea
      render={(auth, id) => <TalentRemote key={id} auth={auth} />}
    />
  );
}
function TalentRemote({ auth }) {
  const api = useMemo(
    () =>
      createTalentApi({
        baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
        getToken: async () =>
          (await auth.auth.getSession()).data.session?.access_token
      }),
    [auth]
  );
  const [data, setData] = useState(null),
    [me, setMe] = useState(null),
    [company, setCompany] = useState(''),
    [selected, setSelected] = useState(''),
    [mode, setMode] = useState('reviewer'),
    [detail, setDetail] = useState(null),
    [pending, setPending] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const busy = useRef(false),
    active = useRef(true);
  useEffect(
    () => () => {
      active.current = false;
    },
    []
  );
  const load = useCallback(async () => {
    const [identity, workspace] = await Promise.all([
      api.me(),
      api.workspace()
    ]);
    if (active.current) {
      setMe(identity);
      setData(workspace);
    }
  }, [api]);
  const run = useCallback(async (action, message = '') => {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setError('');
    setNotice('');
    try {
      await action();
      if (active.current) setNotice(message);
      return true;
    } catch (e) {
      if (active.current) setError(errorMessage(e));
      return false;
    } finally {
      busy.current = false;
      if (active.current) setPending(false);
    }
  }, []);
  useEffect(() => {
    run(load);
  }, [run, load]);
  const reviewer = mode === 'reviewer',
    current =
      data?.companies.find((c) => c.companyId === company) ??
      data?.companies[0];
  const items = reviewer
    ? (data?.assessments ?? []).filter(
        (a) => a.companyId === current?.companyId
      )
    : (data?.invitations ?? []);
  const a = items.find((x) => x.assessmentId === selected) ?? items[0];
  const cid = a?.companyId,
    aid = a?.assessmentId,
    scope = useMemo(
      () => (cid && aid ? { companyId: cid, assessmentId: aid } : null),
      [cid, aid]
    );
  const loadDetail = useCallback(async () => {
    if (scope) {
      const result = reviewer
        ? await api.reviews(scope)
        : await api.read(scope);
      if (active.current) setDetail(result);
    }
  }, [api, scope, reviewer]);
  useEffect(() => {
    let valid = true;
    setDetail(null);
    if (scope)
      (reviewer ? api.reviews(scope) : api.read(scope))
        .then((result) => {
          if (valid && active.current) setDetail(result);
        })
        .catch((e) => {
          if (valid && active.current) setError(errorMessage(e));
        });
    return () => {
      valid = false;
    };
  }, [api, scope, reviewer]);
  const mutate = (action, message) =>
    run(async () => {
      await action();
      await load();
      await loadDetail();
    }, message);
  return (
    <div aria-busy={pending}>
      <header className="workspace-bar">
        <div>
          <strong>{me?.username ?? 'Conta do piloto'}</strong>
          <p className="muted">
            Seu ID de candidato: <code>{me?.id}</code>
          </p>
        </div>
        <div className="actions">
          <button
            className="button secondary"
            disabled={pending}
            onClick={() =>
              run(async () => {
                await load();
                await loadDetail();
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
              })
            }
          >
            Sair
          </button>
        </div>
      </header>
      <div className="role-controls" role="group" aria-label="Área Talent">
        <button
          aria-pressed={reviewer}
          disabled={pending}
          onClick={() => {
            setMode('reviewer');
            setSelected('');
          }}
        >
          Empresa
        </button>
        <button
          aria-pressed={!reviewer}
          disabled={pending}
          onClick={() => {
            setMode('candidate');
            setSelected('');
          }}
        >
          Candidato
        </button>
      </div>
      <p className="status" role="status">
        {pending ? 'Consultando a API…' : notice}
      </p>
      <p role="alert" className="connected-error">
        {error}
      </p>
      {reviewer && (
        <>
          <details>
            <summary>Criar empresa fictícia</summary>
            <ActionForm
              disabled={pending}
              fields={[{ name: 'name', label: 'Nome da empresa fictícia' }]}
              submit="Criar workspace"
              onSave={(v) =>
                run(async () => {
                  const c = await api.createCompany(v.name);
                  await load();
                  setCompany(c.companyId);
                }, 'Workspace persistido.')
              }
            />
          </details>
          {current && (
            <>
              <label className="organization-select">
                Empresa
                <select
                  value={current.companyId}
                  disabled={pending}
                  onChange={(e) => {
                    setCompany(e.target.value);
                    setSelected('');
                  }}
                >
                  {data.companies.map((c) => (
                    <option key={c.companyId} value={c.companyId}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <details>
                <summary>Criar avaliação</summary>
                <ActionForm
                  disabled={pending}
                  fields={[
                    { name: 'title', label: 'Título' },
                    {
                      name: 'instructions',
                      label: 'Orientações',
                      multiline: true
                    },
                    {
                      name: 'criteria',
                      label: 'Critérios de revisão',
                      multiline: true,
                      maxLength: 3000
                    }
                  ]}
                  submit="Salvar avaliação"
                  onSave={(v) =>
                    run(async () => {
                      const a = await api.createAssessment(
                        current.companyId,
                        v
                      );
                      await load();
                      setSelected(a.assessmentId);
                    }, 'Rascunho persistido.')
                  }
                />
              </details>
            </>
          )}
          {!current && data && (
            <p className="muted">
              Crie uma empresa fictícia para iniciar ou abra a área Candidato
              para seus convites.
            </p>
          )}
        </>
      )}
      {!reviewer && (
        <p className="muted">
          Somente avaliações publicadas com convite para sua conta aparecem
          aqui.
        </p>
      )}
      <ul className="assignment-list">
        {items.map((x) => (
          <li key={x.assessmentId}>
            <button
              disabled={pending}
              aria-current={x.assessmentId === aid ? 'true' : undefined}
              onClick={() => setSelected(x.assessmentId)}
            >
              <strong>{x.title}</strong>
              <span>
                {reviewer
                  ? x.publishedAt
                    ? 'Publicada'
                    : 'Rascunho'
                  : x.companyName}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!items.length && data && (
        <p className="muted note">
          {reviewer
            ? 'Nenhuma avaliação criada nesta empresa.'
            : 'Nenhum convite disponível.'}
        </p>
      )}
      {a && (
        <article className="assignment-detail">
          <h2>{a.title}</h2>
          <p className="instruction-text">{a.instructions}</p>
          <h3>Critérios</h3>
          <p className="instruction-text">{a.criteria}</p>
          <p className="muted">
            Revisão humana desta avaliação. Não é nota universal de competência,
            seleção automática ou rating.
          </p>
          {reviewer ? (
            <>
              {!a.publishedAt && (
                <button
                  className="button primary"
                  disabled={pending}
                  onClick={() =>
                    mutate(() => api.publish(scope), 'Avaliação publicada.')
                  }
                >
                  Publicar avaliação
                </button>
              )}
              {a.publishedAt && (
                <details>
                  <summary>Convidar candidato</summary>
                  <ActionForm
                    disabled={pending}
                    fields={[
                      {
                        name: 'candidateId',
                        label: 'ID do candidato',
                        maxLength: 36
                      }
                    ]}
                    submit="Registrar convite"
                    onSave={(v) =>
                      mutate(
                        () => api.invite(scope, v.candidateId),
                        'Convite registrado para a conta; nenhuma mensagem externa enviada.'
                      )
                    }
                  />
                </details>
              )}
              <h3>Entregas com consentimento vigente</h3>
              {Array.isArray(detail) && !detail.length && (
                <p className="muted">Aguardando entrega autorizada.</p>
              )}
              {Array.isArray(detail) &&
                detail.map((r) => (
                  <TalentReview
                    key={r.candidateId + String(r.releasedAt)}
                    review={r}
                    pending={pending}
                    onSave={(body) =>
                      mutate(
                        () => api.feedback(scope, r.candidateId, body),
                        'Rascunho de feedback salvo.'
                      )
                    }
                    onPublish={() =>
                      mutate(
                        () => api.release(scope, r.candidateId),
                        'Resultado publicado.'
                      )
                    }
                  />
                ))}
            </>
          ) : (
            detail && (
              <CandidateDetail
                key={aid}
                detail={detail}
                pending={pending}
                onConsent={(allowed) =>
                  mutate(
                    () => api.consent(scope, allowed),
                    allowed
                      ? 'Participação autorizada.'
                      : 'Consentimento retirado. Novos envios e revisão estão bloqueados.'
                  )
                }
                onSubmit={(body) =>
                  mutate(
                    () => api.submit(scope, body),
                    'Solução recebida e persistida.'
                  )
                }
              />
            )
          )}
        </article>
      )}
    </div>
  );
}
function CandidateDetail({ detail, pending, onConsent, onSubmit }) {
  const [body, setBody] = useState('');
  return (
    <>
      <section className="auth-panel">
        <h3>Participação voluntária</h3>
        <p>
          O consentimento vale somente para esta avaliação. Revogar bloqueia
          novos envios, revisão e publicação. O histórico sintético permanece
          protegido no banco descartável até seu descarte pelo operador. Nenhum
          contato ou oportunidade profissional é autorizado.
        </p>
        <div className="actions">
          <button
            className="button secondary"
            disabled={pending || detail.allowed}
            onClick={() => onConsent(true)}
          >
            Autorizar participação
          </button>
          <button
            className="button quiet"
            disabled={pending || !detail.allowed}
            onClick={() => onConsent(false)}
          >
            Retirar consentimento
          </button>
        </div>
      </section>
      {detail.allowed && !detail.submission && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (body.trim()) onSubmit(body);
          }}
        >
          <CodeEditor value={body} onChange={setBody} />
          <button className="button primary" disabled={pending || !body.trim()}>
            Enviar solução
          </button>
        </form>
      )}
      {detail.submission && (
        <section>
          <h3>Solução entregue</h3>
          <pre className="solution-text">{detail.submission.body}</pre>
        </section>
      )}
      <h3>Resultado e feedback</h3>
      {detail.feedback ? (
        <p className="instruction-text">{detail.feedback.body}</p>
      ) : (
        <p className="muted">
          O feedback aparece somente após publicação e com consentimento
          vigente.
        </p>
      )}
    </>
  );
}
function TalentReview({ review, pending, onSave, onPublish }) {
  const [body, setBody] = useState(review.feedbackBody ?? '');
  return (
    <section className="submission-review">
      <h4>
        Candidato <code>{review.candidateId}</code>
      </h4>
      <pre className="solution-text">{review.body}</pre>
      {review.releasedAt ? (
        <>
          <p>Feedback publicado</p>
          <p className="instruction-text">{review.feedbackBody}</p>
        </>
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (body.trim()) onSave(body);
            }}
          >
            <label>
              Feedback manual
              <textarea
                rows={4}
                maxLength={10000}
                value={body}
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
              pending || !review.feedbackBody || body !== review.feedbackBody
            }
            onClick={onPublish}
          >
            Publicar resultado
          </button>
        </>
      )}
    </section>
  );
}
