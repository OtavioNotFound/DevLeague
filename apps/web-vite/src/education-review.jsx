import { shortIdentifier } from './activity-presentation.js';
import React, { useState, useRef } from 'react';
import { Delivery, Grade } from './education-assignment.jsx';
import { useUnsavedWork } from './use-unsaved-work.js';
export function ReviewQueue({ reviews, pending, onSave, onPublish }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const dirty = useRef(false);
  const [unsaved, setUnsaved] = useState(false);
  useUnsavedWork(unsaved, 'Há uma revisão não salva. Sair e descartar essas alterações?');
  const visible = reviews.filter(
    (r) =>
      (r.studentName || r.submission.studentId)
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR')) &&
      (filter === 'all' ||
        (filter === 'published') === Boolean(r.feedback?.releasedAt))
  );
  const selected =
    visible.find((r) => r.submission.studentId === selectedId) || visible[0];
  function canLeave() {
    return (
      !dirty.current ||
      window.confirm('Há uma revisão não salva. Descartar essas alterações?')
    );
  }
  function choose(id) {
    if (canLeave()) {
      dirty.current = false;
      setUnsaved(false);
      setSelectedId(id);
    }
  }
  return (
    <section className="review-workspace" aria-label="Fila de correções">
      <div className="edu-toolbar">
        <label>
          Buscar aluno
          <input
            type="search"
            value={query}
            onChange={(e) => {
              if (canLeave()) {
                dirty.current = false;
                setQuery(e.target.value);
                setUnsaved(false);
              }
            }}
          />
        </label>
        <label>
          Feedback
          <select
            aria-label="Estado do feedback"
            value={filter}
            onChange={(e) => {
              if (canLeave()) {
                dirty.current = false;
                setFilter(e.target.value);
                setUnsaved(false);
              }
            }}
          >
            <option value="all">Todos</option>
            <option value="pending">Aguardando revisão</option>
            <option value="published">Publicado</option>
          </select>
        </label>
      </div>
      {!visible.length ? (
        <p className="edu-empty">
          Nenhuma entrega nesta seleção. Ajuste a busca ou aguarde os alunos
          enviarem.
        </p>
      ) : (
        <div className="review-split">
          <aside aria-label="Entregas dos alunos">
            <ul className="edu-list">
              {visible.map((r, index) => (
                <li key={r.submission.studentId}>
                  <button
                    aria-current={selected === r ? 'true' : undefined}
                    aria-label={r.studentName || `Aluno ${r.submission.studentId}`}
                    disabled={pending}
                    onClick={() => choose(r.submission.studentId)}
                  >
                    <span>
                      <small>
                        Entrega {index + 1} · versão{' '}
                        {r.submission.assignmentVersion}
                      </small>
                      <strong>{r.studentName || `Aluno · ${shortIdentifier(r.submission.studentId)}`}</strong>
                      <small>
                        {r.feedback?.releasedAt
                          ? 'Feedback publicado'
                          : 'Revisão privada'}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <div className="review-selected">
            <SubmissionReview
              key={
                selected.submission.studentId +
                String(selected.feedback?.releasedAt)
              }
              review={selected}
              configuration={selected.configuration}
              pending={pending}
              onDirty={() => {
                dirty.current = true;
                setUnsaved(true);
              }}
              onSave={async (body, scores) => {
                const ok = await onSave(
                  selected.submission.studentId,
                  body,
                  scores
                );
                if (ok !== false) { dirty.current = false; setUnsaved(false); }
              }}
              onPublish={() => onPublish(selected.submission.studentId)}
            />
            {visible.length > 1 && (
              <div className="actions">
                <button
                  className="button secondary"
                  disabled={pending || visible.indexOf(selected) === 0}
                  onClick={() =>
                    choose(
                      visible[visible.indexOf(selected) - 1].submission
                        .studentId
                    )
                  }
                >
                  Entrega anterior
                </button>
                <button
                  className="button secondary"
                  disabled={
                    pending || visible.indexOf(selected) === visible.length - 1
                  }
                  onClick={() =>
                    choose(
                      visible[visible.indexOf(selected) + 1].submission
                        .studentId
                    )
                  }
                >
                  Próxima entrega
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
export function SubmissionReview({
  review,
  configuration,
  pending,
  onSave,
  onPublish,
  onDirty
}) {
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
        {review.studentName || (
          <>
            Aluno <code title={review.submission.studentId}>{shortIdentifier(review.submission.studentId)}</code>
          </>
        )}
      </h4>
      <Delivery
        body={review.submission.body}
        project={configuration?.type === 'software_project'}
      />
      {review.feedback?.releasedAt ? (
        <>
          <p className="status">Feedback publicado</p><p className="muted">O aluno já pode consultar esta avaliação. A revisão publicada permanece disponível na atividade.</p>
          <p className="instruction-text">{review.feedback.body}</p>
          <Grade assessment={review.feedback.assessment} />
        </>
      ) : (
        <>
          <aside className="review-privacy" aria-label="Visibilidade do feedback">
            <strong>Revisão privada</strong>
            <p>O aluno só verá suas observações e a nota depois de você publicar. Primeiro salve o feedback; depois confira e publique.</p>
          </aside>
          <form
            onInput={onDirty}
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
                aria-label="Feedback manual"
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
