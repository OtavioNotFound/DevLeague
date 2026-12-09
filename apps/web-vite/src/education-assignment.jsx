import React, { useRef, useState } from 'react';
import { CodeEditor } from './code-editor.jsx';
import { useUnsavedWork } from './use-unsaved-work.js';
function localDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function MilestoneFields({ value, onChange, disabled }) {
  function update(index, field, next) {
    onChange(
      value.map((milestone, i) =>
        i === index ? { ...milestone, [field]: next } : milestone
      )
    );
  }
  return (
    <fieldset className="milestone-fields">
      <legend>Etapas do projeto</legend>
      <p className="muted">
        Divida a entrega em marcos que o aluno possa acompanhar. O prazo de cada
        etapa é opcional.
      </p>
      {value.map((milestone, index) => (
        <div className="milestone-author" key={index}>
          <label>
            Nome do marco {index + 1}
            <input
              value={milestone.name}
              required
              maxLength={160}
              disabled={disabled}
              onChange={(e) => update(index, 'name', e.target.value)}
            />
          </label>
          <label>
            Descrição do marco {index + 1}
            <textarea
              value={milestone.description}
              maxLength={2000}
              rows={3}
              disabled={disabled}
              onChange={(e) => update(index, 'description', e.target.value)}
            />
          </label>
          <label>
            Prazo do marco {index + 1}
            <input
              type="datetime-local"
              value={milestone.deadline}
              disabled={disabled}
              onChange={(e) => update(index, 'deadline', e.target.value)}
            />
          </label>
          <button
            type="button"
            className="button quiet"
            disabled={disabled}
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            Remover marco {index + 1}
          </button>
        </div>
      ))}
      <button
        type="button"
        className="button secondary"
        disabled={disabled || value.length >= 20}
        onClick={() =>
          onChange([...value, { name: '', description: '', deadline: '' }])
        }
      >
        Adicionar marco
      </button>
    </fieldset>
  );
}
function RubricFields({ value, onChange, disabled }) {
  const rows = value ? value.split('\n').map((line) => line.split('|')) : [];
  function update(index, column, next) {
    const changed = rows.map((row, i) =>
      i === index
        ? [row[0] || '', row[1] || '', row[2] || ''].map((part, j) =>
            j === column ? next.replaceAll('|', '') : part
          )
        : row
    );
    onChange(changed.map((row) => row.join('|')).join('\n'));
  }
  return (
    <fieldset className="rubric-fields">
      <legend>Critérios de avaliação</legend>
      <p className="muted">
        Defina o que será avaliado e quantos pontos cada critério vale.
      </p>
      {rows.map((row, index) => (
        <div className="rubric-row" key={index}>
          <label>
            Nome do critério {index + 1}
            <input
              value={row[0] || ''}
              required
              maxLength={160}
              disabled={disabled}
              onChange={(e) => update(index, 0, e.target.value)}
            />
          </label>
          <label>
            Pontos máximos {index + 1}
            <input
              type="number"
              min="0.01"
              max="1000"
              step="0.01"
              value={row[1]?.trim() || ''}
              required
              disabled={disabled}
              onChange={(e) => update(index, 1, e.target.value)}
            />
          </label>
          <label>
            Descrição do critério {index + 1}
            <input
              value={row[2] || ''}
              maxLength={2000}
              disabled={disabled}
              onChange={(e) => update(index, 2, e.target.value)}
            />
          </label>
          <button
            type="button"
            className="button quiet"
            disabled={disabled}
            onClick={() =>
              onChange(
                rows
                  .filter((_, i) => i !== index)
                  .map((parts) => parts.join('|'))
                  .join('\n')
              )
            }
          >
            Remover critério {index + 1}
          </button>
        </div>
      ))}
      <button
        type="button"
        className="button secondary"
        disabled={disabled || rows.length >= 20}
        onClick={() =>
          onChange(
            [...rows, ['', '', '']].map((row) => row.join('|')).join('\n')
          )
        }
      >
        Adicionar critério
      </button>
    </fieldset>
  );
}
export function AssignmentForm({
  pending,
  onSave,
  assignments = [],
  initial = {},
  guided = false,
  onDirty
}) {
  const [type, setType] = useState(
      initial.configuration?.type || 'coding_exercise'
    ),
    [rubric, setRubric] = useState(
      initial.configuration?.rubric
        ?.map((r) => `${r.name} | ${r.maximumPoints} | ${r.description}`)
        .join('\n') || ''
    ),
    [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const [unsaved, setUnsaved] = useState(false);
  useUnsavedWork(unsaved);
  const [milestones, setMilestones] = useState(() =>
    (initial.configuration?.milestones || []).map((m) => ({
      ...m,
      deadline: localDateTime(m.deadline)
    }))
  );
  const formRef = useRef(null);
  const stepHeading = useRef(null);
  const steps = ['Atividade', 'Conteúdo', 'Avaliação'];
  function goStep(next) {
    if (next > step) {
      const fields = formRef.current.querySelectorAll(
        `[data-author-step="${step}"] input, [data-author-step="${step}"] textarea, [data-author-step="${step}"] select`
      );
      for (const field of fields) if (!field.reportValidity()) return;
    }
    setStep(next);
    requestAnimationFrame(() => stepHeading.current?.focus());
  }
  const project = type === 'software_project';
  const field = (name, label, multiline = false) => (
    <label>
      {label}
      {multiline ? (
        <textarea
          name={name}
          defaultValue={initial.configuration?.[name] || ''}
          rows={4}
          maxLength={10000}
        />
      ) : (
        <input
          name={name}
          defaultValue={initial.configuration?.[name] || ''}
          maxLength={160}
        />
      )}
    </label>
  );
  return (
    <form
      className={`connected-form ${guided ? 'teacher-author-form' : ''}`}
      ref={formRef}
      noValidate={guided}
      onInput={() => { setUnsaved(true); onDirty?.(); }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (guided && step < 2) {
          goStep(step + 1);
          return;
        }
        const form = e.currentTarget;
        if (guided) {
          for (const field of form.querySelectorAll(
            'input, textarea, select'
          )) {
            if (!field.checkValidity()) {
              setStep(
                Number(field.closest('[data-author-step]').dataset.authorStep)
              );
              requestAnimationFrame(() => field.reportValidity());
              return;
            }
          }
        }
        const v = Object.fromEntries(new FormData(form));
        try {
          const parseLines = (v, fn) =>
            String(v || '')
              .split('\n')
              .filter((x) => x.trim())
              .map((x) => fn(x.split('|').map((s) => s.trim())));
          const configuration = {
            type,
            description: v.description,
            deadline: v.deadline ? new Date(v.deadline).toISOString() : null,
            language: project ? 'plaintext' : v.language,
            starterCode: v.starterCode || '',
            examples: v.examples || '',
            expectedBehavior: v.expectedBehavior || '',
            requirements: v.requirements || '',
            technologies: v.technologies || '',
            deliverables: v.deliverables || '',
            milestones: project
              ? milestones.map((m) => ({
                  name: m.name.trim(),
                  description: m.description.trim(),
                  deadline: m.deadline
                    ? new Date(m.deadline).toISOString()
                    : null
                }))
              : [],
            rubric: parseLines(
              rubric,
              ([name, maximumPoints, description = '']) => ({
                name,
                maximumPoints: Number(maximumPoints),
                description
              })
            )
          };
          if (
            configuration.rubric.some(
              (x) =>
                !x.name ||
                !Number.isFinite(x.maximumPoints) ||
                x.maximumPoints <= 0
            )
          )
            throw Error('Informe nome e pontuação positiva em cada critério.');
          setError('');
          if (
            await onSave({
              title: v.title,
              instructions: v.instructions,
              configuration
            })
          ) {
            setUnsaved(false);
            form.reset();
          }
        } catch (err) {
          setError(err.message);
        }
      }}
    >
      {guided && (
        <>
          <p className="author-help">Ao final, a atividade será salva como rascunho. Você confere e publica quando estiver pronta.</p>
          <ol className="teacher-steps" aria-label="Etapas de criação">
            {steps.map((label, i) => (
              <li key={label} aria-current={step === i ? 'step' : undefined}>
                <button
                  type="button"
                  disabled={pending || i > step}
                  onClick={() => {
                    if (i <= step) goStep(i);
                  }}
                  aria-disabled={i > step}
                >
                  <span>{i + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
          <h3 ref={stepHeading} tabIndex={-1}>
            {steps[step]}
          </h3>
        </>
      )}
      <fieldset
        data-author-step="0"
        hidden={guided && step !== 0}
        disabled={pending}
      >
        <legend className="sr-only">Identificação da atividade</legend>
        <label>
          Tipo de atividade
          <select
            aria-label="Tipo de atividade"
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={pending}
          >
            <option value="coding_exercise">Exercício de programação</option>
            <option value="software_project">Projeto completo</option>
          </select>
        </label>
        <label>
          Título da atividade <span className="field-requirement">(obrigatório)</span>
          <input
            name="title"
            aria-label="Título da atividade"
            autoComplete="off"
            defaultValue={initial.title || ''}
            required
            maxLength={160}
          />
        </label>
        <p className="author-help">{project ? 'Projeto: o aluno entrega uma referência de repositório e acompanha as etapas definidas por você.' : 'Exercício: o aluno escreve uma solução para sua revisão. Não há correção automática.'}</p>
        {field('description', 'Descrição', true)}
      </fieldset>
      <fieldset
        data-author-step="1"
        hidden={guided && step !== 1}
        disabled={pending}
      >
        <legend className="sr-only">Conteúdo da atividade</legend>
        <label>
          Orientações <span className="field-requirement">(obrigatório)</span>
          <textarea
            name="instructions"
            aria-label="Orientações"
            defaultValue={initial.instructions || ''}
            required
            rows={4}
            maxLength={10000}
          />
        </label>
        {project ? (
          <>
            {field('requirements', 'Requisitos funcionais', true)}
            {field('technologies', 'Tecnologias recomendadas')}
            {field('deliverables', 'Entregáveis obrigatórios', true)}
            <MilestoneFields
              value={milestones}
              onChange={(next) => {
                setMilestones(next);
                setUnsaved(true);
                onDirty?.();
              }}
              disabled={pending}
            />
          </>
        ) : (
          <>
            <label>
              Linguagem
              <select
                name="language"
                defaultValue={initial.configuration?.language || 'javascript'}
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="plaintext">Outra (revisão de texto)</option>
              </select>
            </label>
            {field('starterCode', 'Código inicial', true)}
            {field('examples', 'Exemplos públicos de entrada e saída', true)}
            {field('expectedBehavior', 'Comportamento esperado', true)}
          </>
        )}
      </fieldset>
      <fieldset
        data-author-step="2"
        hidden={guided && step !== 2}
        disabled={pending}
      >
        <legend className="sr-only">Prazo e avaliação</legend>
        <label>
          Prazo (horário local)
          <input
            name="deadline"
            type="datetime-local"
            defaultValue={
              initial.configuration?.deadline
                ? new Date(
                    new Date(initial.configuration.deadline).getTime() -
                      new Date(
                        initial.configuration.deadline
                      ).getTimezoneOffset() *
                        60000
                  )
                    .toISOString()
                    .slice(0, 16)
                : ''
            }
          />
        </label>
        <details className="author-optional"><summary>Usar critérios de outra atividade (opcional)</summary><label>
          Reutilizar rubrica de uma atividade
          <select
            defaultValue=""
            onChange={(e) => {
              const c = assignments.find(
                (a) => a.assignmentId === e.target.value
              )?.configuration;
              if (c)
                setRubric(
                  c.rubric
                    .map(
                      (r) => `${r.name} | ${r.maximumPoints} | ${r.description}`
                    )
                    .join('\n')
                );
            }}
          >
            <option value="">Selecionar atividade</option>
            {assignments
              .filter((a) => a.configuration?.rubric?.length)
              .map((a) => (
                <option key={a.assignmentId} value={a.assignmentId}>
                  {a.title}
                </option>
              ))}
          </select>
        </label>
        </details>
        <RubricFields
          value={rubric}
          onChange={(next) => {
            setRubric(next);
            setUnsaved(true);
            onDirty?.();
          }}
          disabled={pending}
        />
        <p className="muted">
          Revisão humana. Pontos com até duas casas decimais. Feedback fica
          privado até a publicação.
        </p>
      </fieldset>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="teacher-author-actions">
        {guided && step > 0 && (
          <button
            type="button"
            className="button quiet"
            disabled={pending}
            onClick={() => goStep(step - 1)}
          >
            Voltar
          </button>
        )}
        {guided && step < 2 ? (
          <button
            type="button"
            className="button primary"
            disabled={pending}
            onClick={(e) => {
              e.preventDefault();
              goStep(step + 1);
            }}
          >
            Continuar
          </button>
        ) : (
          <button
            key="save"
            type="submit"
            className="button secondary"
            disabled={pending}
          >
            Salvar rascunho
          </button>
        )}
      </div>
    </form>
  );
}
export function AssignmentBrief({ assignment }) {
  const c = assignment.configuration;
  if (!c) return null;
  return (
    <section className="assignment-brief">
      <p className="kicker">
        {c.type === 'software_project'
          ? 'Projeto completo'
          : 'Exercício de programação'}
        {c.language && c.type !== 'software_project' ? ` · ${c.language}` : ''}
      </p>
      {c.description && <p className="instruction-text">{c.description}</p>}
      {c.deadline && (
        <p>Prazo: {new Date(c.deadline).toLocaleString('pt-BR')}</p>
      )}
      {[
        ['requirements', 'Requisitos'],
        ['technologies', 'Tecnologias recomendadas'],
        ['deliverables', 'Entregáveis'],
        ['examples', 'Exemplos públicos'],
        ['expectedBehavior', 'Comportamento esperado']
      ].map(([k, label]) =>
        c[k] ? (
          <section key={k}>
            <h4>{label}</h4>
            <p className="instruction-text">{c[k]}</p>
          </section>
        ) : null
      )}
      {c.rubric?.length > 0 && (
        <section>
          <h4>Critérios de avaliação</h4>
          <ul>
            {c.rubric.map((r) => (
              <li key={r.name}>
                {r.name}: até {r.maximumPoints} pontos. {r.description}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
export function Delivery({ body, project = false }) {
  if (!project) return <pre className="solution-text">{body}</pre>;
  let d;
  try {
    d = JSON.parse(body);
  } catch {
    return <pre className="solution-text">{body}</pre>;
  }
  // Defense in depth: only canonical public HTTPS repository links become anchors.
  const safe =
    /^https:\/\/(github\.com|gitlab\.com|bitbucket\.org)\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(
      d.repositoryUrl
    );
  return (
    <section>
      <p>
        {safe ? (
          <a href={d.repositoryUrl} target="_blank" rel="noopener noreferrer">
            {d.repositoryUrl}
          </a>
        ) : (
          String(d.repositoryUrl)
        )}
      </p>
      <p>
        Branch ou commit: <code>{String(d.reference)}</code>
      </p>
      <p className="instruction-text">{String(d.notes || '')}</p>
      <p className="instruction-text">{String(d.deliverables || '')}</p>
      <p className="muted">
        Referência declarada pelo aluno; propriedade e existência do commit não
        verificadas. Nenhum repositório foi clonado ou executado.
      </p>
    </section>
  );
}
export function Grade({ assessment }) {
  return assessment ? (
    <section className="feedback">
      <h4>
        Resultado: {assessment.totalPoints} / {assessment.maximumPoints} pontos
      </h4>
      <ul>
        {assessment.criteria.map((c) => (
          <li key={c.name}>
            {c.name}: {c.awardedPoints} / {c.maximumPoints}. {c.feedback}
          </li>
        ))}
      </ul>
    </section>
  ) : null;
}
export function StudentWork({
  detail,
  pending,
  onSubmit,
  onDraft,
  inMemory = false
}) {
  const c =
      (detail.submission ? detail.configuration : null) ||
      detail.assignment.configuration ||
      {},
    project = c.type === 'software_project';
  const [body, setBody] = useState(detail.draft?.body || c.starterCode || '');
  const [milestones, setMilestones] = useState(
    detail.draft?.milestones ||
      c.milestones?.map(() => ({ completed: false, reference: '' })) ||
      []
  );
  const [repo, setRepo] = useState(() => {
    try {
      return JSON.parse(detail.draft?.body || '{}');
    } catch {
      return {};
    }
  });
  const payload = project
    ? JSON.stringify({
        repositoryUrl: repo.repositoryUrl || '',
        reference: repo.reference || '',
        notes: repo.notes || '',
        deliverables: repo.deliverables || ''
      })
    : body;
  const signature = JSON.stringify([payload, milestones]);
  const [acknowledged, setAcknowledged] = useState(signature);
  const [saving, setSaving] = useState(false);
  const [workNotice, setWorkNotice] = useState('');
  useUnsavedWork(signature !== acknowledged);
  async function saveDraft() {
    setSaving(true); setWorkNotice('');
    try {
      const ok = await onDraft(payload, milestones);
      if (ok !== false) { setAcknowledged(signature); setWorkNotice(inMemory ? 'Rascunho salvo nesta demonstração.' : 'Rascunho confirmado pelo servidor.'); }
    } finally { setSaving(false); }
  }
  return (
    <div className="student-work">
      <section className="student-work-brief">
        <AssignmentBrief assignment={detail.assignment} />
        <p className="instruction-text">{detail.assignment.instructions}</p>
      </section>
      <section className="student-work-solution">
        {workNotice && <p role="status" className="edu-notice">{workNotice}</p>}
        {project && (
          <section>
            <h4>Progresso declarado pelo aluno</h4>
            <p className="muted">
              Marcar um marco não significa aprovação do professor. Salve o
              rascunho para persistir o progresso.
            </p>
            {c.milestones?.map((m, i) => (
              <div className="milestone" key={m.name}>
                <label>
                  <input
                    type="checkbox"
                    checked={milestones[i]?.completed || false}
                    disabled={pending}
                    onChange={(e) =>
                      setMilestones((ms) =>
                        ms.map((x, j) =>
                          i === j ? { ...x, completed: e.target.checked } : x
                        )
                      )
                    }
                  />
                  {m.name}
                </label>
                <p>{m.description}</p>
                {m.deadline && (
                  <p>Prazo: {new Date(m.deadline).toLocaleString('pt-BR')}</p>
                )}
                <label>
                  Referência de entrega — {m.name}
                  <input
                    value={milestones[i]?.reference || ''}
                    maxLength={500}
                    onChange={(e) =>
                      setMilestones((ms) =>
                        ms.map((x, j) =>
                          i === j ? { ...x, reference: e.target.value } : x
                        )
                      )
                    }
                  />
                </label>
              </div>
            ))}
          </section>
        )}
        {detail.submission ? (
          <section>
            <h4>Solução entregue</h4>
            <Delivery body={detail.submission.body} project={project} />
            <p>
              {inMemory ? 'Entrega nesta demonstração' : 'Entrega persistida'} ·
              versão {detail.submission.assignmentVersion}
            </p>
          </section>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setWorkNotice('');
              const ok = await onSubmit(payload);
              if (ok !== false) setAcknowledged(signature);
            }}
          >
            {project ? (
              <>
                <p className="muted">
                  Desenvolva na IDE de sua preferência. Aceitamos referências
                  HTTPS públicas de GitHub, GitLab e Bitbucket; nenhum acesso
                  OAuth é necessário.
                </p>
                {[
                  ['repositoryUrl', 'URL do repositório', 'url'],
                  ['reference', 'Branch ou commit', 'text'],
                  ['notes', 'Notas de entrega', 'text'],
                  ['deliverables', 'Entregáveis apresentados', 'text']
                ].map(([key, label, type]) => (
                  <label key={key}>
                    {label}
                    <input
                      type={type}
                      required={['repositoryUrl', 'reference'].includes(key)}
                      maxLength={key === 'repositoryUrl' ? 500 : 5000}
                      value={repo[key] || ''}
                      onChange={(e) =>
                        setRepo({ ...repo, [key]: e.target.value })
                      }
                    />
                  </label>
                ))}
              </>
            ) : (
              <CodeEditor
                value={body}
                onChange={setBody}
                language={c.language}
              />
            )}
            <div className="actions">
              <button
                type="button"
                className="button secondary"
                disabled={pending || saving}
                onClick={saveDraft}
              >
                Salvar rascunho e progresso
              </button>
              <button
                className="button primary"
                disabled={pending || !payload.trim()}
              >
                Enviar solução
              </button>
            </div>
            <p className="muted">Salvar rascunho permite continuar depois. Enviar solução entrega este trabalho ao professor para revisão; confira o texto antes de enviar.{inMemory && ' Nesta demonstração, rascunhos e entregas reiniciam ao recarregar.'}</p>
          </form>
        )}
        {detail.submission && project && (
          <button
            className="button secondary"
            disabled={pending}
            onClick={saveDraft}
          >
            Salvar progresso declarado
          </button>
        )}
        <section>
          <h4>Feedback do professor</h4>
          {detail.feedback ? (
            <>
              <p className="instruction-text">{detail.feedback.body}</p>
              <Grade assessment={detail.feedback.assessment} />
            </>
          ) : (
            <p className="muted">
              O feedback aparece aqui depois que o professor publicar.
            </p>
          )}
        </section>
      </section>
    </div>
  );
}

export function AssignmentEditor({ assignment, pending, onSave }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button
        className="button secondary"
        type="button"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Fechar edição' : 'Editar atividade / nova versão'}
      </button>
      {open && (
        <AssignmentForm
          key={assignment.version}
          initial={assignment}
          pending={pending}
          onSave={onSave}
        />
      )}
    </section>
  );
}
