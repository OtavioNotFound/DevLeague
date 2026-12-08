import React, { useState, useEffect } from 'react';
import {
  initialTalent,
  talentReviewer,
  talentCandidate,
  talentView,
  talentTransition
} from './talent.js';
import { CodeEditor } from './code-editor.jsx';
export function TalentWorkspace() {
  const [state, setState] = useState(initialTalent),
    [actor, setActor] = useState(talentReviewer),
    [selected, setSelected] = useState(''),
    [notice, setNotice] = useState(''),
    [error, setError] = useState(''),
    [body, setBody] = useState(''),
    [feedback, setFeedback] = useState('');
  const view = talentView(state, actor),
    reviewer = actor.role === 'REVIEWER',
    workspace = view.workspaces[0],
    a = view.assessments.find((x) => x.id === selected) ?? view.assessments[0];
  const submission = view.submissions.find((x) => x.assessmentId === a?.id),
    review = view.feedback.find((x) => x.assessmentId === a?.id),
    consent = view.consents.find(
      (x) => x.assessmentId === a?.id && x.candidateId === talentCandidate.id
    )?.allowed;
  useEffect(() => {
    setFeedback(review?.body ?? '');
  }, [a?.id, actor.id, review?.body]);
  const apply = (action, message) => {
    const result = talentTransition(state, actor, {
      assessmentId: a?.id,
      ...action
    });
    if (result.error) {
      setError(result.error);
      setNotice('');
      return false;
    }
    setState(result.state);
    if (result.id) setSelected(result.id);
    setError('');
    setNotice(message);
    return true;
  };
  const form = (fields, submit, onSave) => (
    <form
      className="connected-form"
      onSubmit={(e) => {
        e.preventDefault();
        const element = e.currentTarget;
        if (onSave(Object.fromEntries(new FormData(element)))) element.reset();
      }}
    >
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          {f.multiline ? (
            <textarea
              name={f.name}
              required
              rows={4}
              maxLength={f.max ?? 10000}
            />
          ) : (
            <input name={f.name} required maxLength={160} />
          )}
        </label>
      ))}
      <button className="button secondary">{submit}</button>
    </form>
  );
  return (
    <>
      <header className="page-intro">
        <div>
          <p className="kicker">Talent · revisão humana</p>
          <h1>Evidências, não rótulos.</h1>
          <p className="lead">
            Uma avaliação técnica com critérios visíveis e participação
            voluntária.
          </p>
        </div>
        <p className="preview-note">
          <strong>Prévia sintética · sem persistência</strong>
          <span>
            Perfis simulados. Dados só em memória, apagados ao recarregar. Não
            há autenticação, envio de convite ou contratação real.
          </span>
        </p>
      </header>
      <div
        className="workspace-bar"
        role="group"
        aria-label="Perfil da prévia Talent"
      >
        <button
          className="button secondary"
          aria-pressed={reviewer}
          onClick={() => {
            setActor(talentReviewer);
            setBody('');
            setFeedback('');
            setError('');
          }}
        >
          Empresa
        </button>
        <button
          className="button secondary"
          aria-pressed={!reviewer}
          onClick={() => {
            setActor(talentCandidate);
            setBody('');
            setFeedback('');
            setError('');
          }}
        >
          Candidato
        </button>
      </div>
      <p role="status" className="status">
        {notice}
      </p>
      <p role="alert" className="connected-error">
        {error}
      </p>
      {reviewer &&
        !workspace &&
        form(
          [{ name: 'name', label: 'Nome da empresa fictícia' }],
          'Criar workspace',
          (v) =>
            apply({ type: 'workspace', ...v }, 'Workspace criado nesta prévia.')
        )}
      {workspace && (
        <section className="auth-panel">
          <h2>{workspace.name}</h2>
          <p className="muted">
            O resultado pertence a esta avaliação. Rating competitivo não é uma
            medida universal de competência.
          </p>
        </section>
      )}
      {reviewer && workspace && (
        <details>
          <summary>Criar avaliação</summary>
          {form(
            [
              { name: 'title', label: 'Título' },
              { name: 'instructions', label: 'Orientações', multiline: true },
              {
                name: 'criteria',
                label: 'Critérios de revisão',
                multiline: true,
                max: 3000
              }
            ],
            'Salvar avaliação',
            (v) =>
              apply(
                { type: 'assessment', ...v },
                'Avaliação salva como rascunho na prévia.'
              )
          )}
        </details>
      )}
      <ul className="assignment-list">
        {view.assessments.map((x) => (
          <li key={x.id}>
            <button
              aria-current={x.id === a?.id ? 'true' : undefined}
              onClick={() => {
                setSelected(x.id);
                setBody('');
                setFeedback('');
              }}
            >
              <strong>{x.title}</strong>
              <span>{x.published ? 'Publicada' : 'Rascunho'}</span>
            </button>
          </li>
        ))}
      </ul>
      {!view.assessments.length && (
        <p className="muted note">
          {reviewer
            ? 'Crie uma avaliação com orientações e critérios.'
            : 'Aguardando convite para uma avaliação publicada.'}
        </p>
      )}
      {a && (
        <article className="assignment-detail">
          <h2>{a.title}</h2>
          <p className="instruction-text">{a.instructions}</p>
          <h3>Critérios</h3>
          <p className="instruction-text">{a.criteria}</p>
          {reviewer ? (
            <>
              <div className="actions">
                {!a.published && (
                  <button
                    className="button primary"
                    onClick={() =>
                      apply(
                        { type: 'publish' },
                        'Avaliação publicada na prévia.'
                      )
                    }
                  >
                    Publicar avaliação
                  </button>
                )}
                {a.published && (
                  <button
                    className="button secondary"
                    disabled={view.invitations.some(
                      (i) => i.assessmentId === a.id
                    )}
                    onClick={() =>
                      apply(
                        { type: 'invite', candidateId: talentCandidate.id },
                        'Convite sintético criado; nenhuma mensagem externa enviada.'
                      )
                    }
                  >
                    Convidar candidato sintético
                  </button>
                )}
              </div>
              <h3>Entrega do candidato</h3>
              {!submission ? (
                <p className="muted">
                  Aguardando consentimento vigente e entrega do candidato.
                </p>
              ) : (
                <>
                  <pre className="solution-text">{submission.body}</pre>
                  {review?.published ? (
                    <>
                      <h4>Feedback publicado</h4>
                      <p className="instruction-text">{review.body}</p>
                    </>
                  ) : (
                    <>
                      <label>
                        Feedback manual
                        <textarea
                          rows={4}
                          maxLength={10000}
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                        />
                      </label>
                      <div className="actions">
                        <button
                          className="button secondary"
                          disabled={!feedback.trim()}
                          onClick={() =>
                            apply(
                              {
                                type: 'feedback',
                                candidateId: talentCandidate.id,
                                body: feedback
                              },
                              'Feedback salvo; ainda privado para a empresa.'
                            )
                          }
                        >
                          Salvar feedback
                        </button>
                        <button
                          className="button primary"
                          disabled={!review || review.body !== feedback}
                          onClick={() =>
                            apply(
                              {
                                type: 'release',
                                candidateId: talentCandidate.id
                              },
                              'Feedback publicado para o candidato.'
                            )
                          }
                        >
                          Publicar resultado
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <section className="auth-panel">
                <h3>Participação voluntária</h3>
                <p>
                  Autorize o uso da sua solução somente nesta avaliação
                  sintética. Retirar o consentimento apaga sua entrega e
                  feedback desta prévia. Não há uso para oportunidades
                  profissionais nem avaliação automática.
                </p>
                <div className="actions">
                  <button
                    className="button secondary"
                    disabled={!!consent}
                    onClick={() =>
                      apply(
                        { type: 'consent', allowed: true },
                        'Participação autorizada para esta avaliação.'
                      )
                    }
                  >
                    Autorizar participação
                  </button>
                  <button
                    className="button quiet"
                    disabled={!consent}
                    onClick={() =>
                      apply(
                        { type: 'consent', allowed: false },
                        'Consentimento retirado; entrega e feedback descartados da prévia.'
                      )
                    }
                  >
                    Retirar consentimento
                  </button>
                </div>
              </section>
              {consent && !submission && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    apply(
                      { type: 'submit', body },
                      'Solução entregue na prévia, sem execução.'
                    );
                  }}
                >
                  <CodeEditor value={body} onChange={setBody} />
                  <button className="button primary" disabled={!body.trim()}>
                    Enviar solução
                  </button>
                </form>
              )}
              {submission && (
                <>
                  <h3>Solução entregue</h3>
                  <pre className="solution-text">{submission.body}</pre>
                </>
              )}
              <h3>Resultado e feedback</h3>
              {review ? (
                <p className="instruction-text">{review.body}</p>
              ) : (
                <p className="muted">
                  O feedback aparece aqui após a empresa publicar o resultado.
                </p>
              )}
            </>
          )}
        </article>
      )}
    </>
  );
}
