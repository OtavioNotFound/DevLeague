import React, { useEffect, useId, useRef, useState } from 'react';
import { initialPreview, limits, student, teacher, transition, viewPreview } from './education.js';

const classroomFields = [{ name: 'name', label: 'Nome da turma' }];
const assignmentFields = [
  { name: 'title', label: 'Título da atividade' },
  { name: 'instructions', label: 'Enunciado', multiline: true }
];
const answerFields = [{ name: 'answer', label: 'Sua resposta', multiline: true }];
const feedbackFields = [{ name: 'feedback', label: 'Feedback manual', multiline: true }];

function TextForm({ fields, onSave, submitLabel, initial = {}, children }) {
  const id = useId();
  const [errors, setErrors] = useState({});
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = onSave(Object.fromEntries(new FormData(form))) ?? {};
    setErrors(nextErrors);
    const first = fields.find(({ name }) => nextErrors[name]);
    if (first) form.elements.namedItem(first.name).focus();
  }

  return (
    <form className="text-form" onSubmit={submit} noValidate autoComplete="off">
      {fields.map(({ name, label, multiline }) => {
        const Control = multiline ? 'textarea' : 'input';
        const fieldId = `${id}-${name}`;
        return (
          <div className="field" key={name}>
            <label htmlFor={fieldId}>{label}</label>
            <Control
              id={fieldId}
              name={name}
              defaultValue={initial[name]}
              required
              maxLength={limits[name]}
              rows={multiline ? 4 : undefined}
              aria-invalid={errors[name] ? true : undefined}
              aria-describedby={errors[name] ? `${fieldId}-error` : undefined}
            />
            {errors[name] && <p className="error" id={`${fieldId}-error`} role="alert">{errors[name]}</p>}
          </div>
        );
      })}
      {errors.form && <p className="error" role="alert">{errors.form}</p>}
      <div className="actions">
        <button className="button primary" type="submit">{submitLabel}</button>
        {children}
      </div>
    </form>
  );
}

function PreviewDialog({ title, children, onClose, opener }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function close() {
    onClose();
    opener.focus();
  }

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={close}>
      <h2 id={titleId}>{title}</h2>
      {children(() => dialog.current.close())}
    </dialog>
  );
}

function assignmentStatus(assignment, submission) {
  if (!assignment.published) return 'Rascunho';
  if (submission?.feedback?.released) return 'Feedback publicado';
  if (submission) return 'Entrega recebida';
  return 'Publicada';
}

function AssignmentDetail({ assignment, submission, isTeacher, apply }) {
  const [error, setError] = useState('');
  function perform(type, message, values = {}) {
    return apply({ type, classroomId: assignment.classroomId, assignmentId: assignment.id, ...values }, message);
  }
  function trigger(type, message) {
    const result = perform(type, message);
    setError(Object.values(result ?? {}).join(' '));
  }

  return (
    <article className="detail" aria-labelledby="assignment-title">
      <p className="kicker">{assignmentStatus(assignment, submission)}</p>
      <h3 id="assignment-title">{assignment.title}</h3>
      <p className="record-text">{assignment.instructions}</p>
      {error && <p className="error" role="alert">{error}</p>}
      {!assignment.published && (
        <button className="button primary" onClick={() => trigger('publishAssignment', 'Atividade publicada.')}>
          Publicar atividade
        </button>
      )}
      {assignment.published && !submission && (isTeacher
        ? <p className="muted note">Aguardando a entrega do aluno de teste.</p>
        : <TextForm fields={answerFields} submitLabel="Enviar resposta"
            onSave={(values) => perform('submitAnswer', 'Resposta enviada.', values)} />)}
      {submission && (
        <section className="submission">
          <h4>{isTeacher ? 'Entrega do aluno de teste' : 'Sua entrega'}</h4>
          <p className="record-text">{submission.answer}</p>
          {submission.feedback?.released ? (
            <div className="feedback">
              <h4>Feedback publicado</h4>
              <p className="record-text">{submission.feedback.text}</p>
            </div>
          ) : isTeacher ? (
            <>
              <TextForm fields={feedbackFields} submitLabel="Salvar rascunho de feedback"
                initial={{ feedback: submission.feedback?.text }}
                onSave={(values) => perform('saveFeedback', 'Rascunho de feedback salvo.', values)} />
              {submission.feedback && (
                <div className="release">
                  <p className="muted">A publicação usa o último rascunho salvo.</p>
                  <button className="button primary" onClick={() => trigger('releaseFeedback', 'Feedback publicado para o aluno.')}>
                    Publicar feedback
                  </button>
                </div>
              )}
            </>
          ) : <p className="muted note">Aguardando o professor publicar o feedback.</p>}
        </section>
      )}
    </article>
  );
}

export function EducationWorkspace({ state, setState, view, setView }) {
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const actionStatus = useRef(null);
  const isTeacher = view.actor === teacher;
  const visible = viewPreview(state, view.actor);
  const classroom = visible.classrooms.find(({ id }) => id === view.classroomId) ?? visible.classrooms[0];
  const assignments = visible.assignments.filter(({ classroomId }) => classroomId === classroom?.id);
  const assignment = assignments.find(({ id }) => id === view.assignmentId) ?? assignments[0];
  const submission = visible.submissions.find(({ assignmentId }) => assignmentId === assignment?.id);

  useEffect(() => {
    if (notice?.focus) actionStatus.current.focus();
  }, [notice]);

  function apply(action, message, select) {
    const result = transition(state, view.actor, action);
    if (result.errors) return result.errors;
    setState(result.state);
    if (select) select(result.id);
    setNotice({ message, focus: !dialog });
  }

  function open(type, event) {
    setDialog({ type, opener: event.currentTarget });
  }

  return (
    <>
      <header className="page-intro">
        <div>
          <h1>Education</h1>
          <p className="lead">Turmas, atividades de programação e feedback em texto.</p>
        </div>
        <p className="preview-note"><strong>Prévia sintética · 18+</strong>
          <span>Os perfis servem para simular o fluxo, sem autenticação. Use dados fictícios. As alterações ficam em memória e somem ao recarregar.</span>
        </p>
      </header>

      <div className="workspace-bar">
        <div className="role-controls" role="group" aria-label="Perfil da prévia">
          <button aria-pressed={isTeacher} onClick={() => { setNotice(null); setView({ ...view, actor: teacher }); }}>Professor</button>
          <button aria-pressed={!isTeacher} onClick={() => { setNotice(null); setView({ ...view, actor: student }); }}>Aluno</button>
        </div>
        <button className="button quiet" onClick={(event) => open('reset', event)}>Reiniciar prévia</button>
      </div>
      <div className="workspace">
        <section className="classroom-index" aria-labelledby="classrooms-heading">
          <h2 id="classrooms-heading">Turmas</h2>
          {isTeacher && <button className="button secondary" onClick={(event) => open('classroom', event)}>Criar turma</button>}
          {visible.classrooms.length ? (
            <ul className="index-list">
              {visible.classrooms.map((item) => (
                <li key={item.id}>
                  <button aria-current={item.id === classroom.id ? 'true' : undefined}
                    onClick={() => { setNotice(null); setView({ ...view, classroomId: item.id, assignmentId: null }); }}>
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="muted">{isTeacher ? 'Nenhuma turma criada.' : 'Nenhuma turma disponível.'}</p>}
        </section>

        <section className="workspace-content" aria-labelledby="workspace-heading">
          <p className="status" role="status" tabIndex={-1} ref={actionStatus}>{notice?.message}</p>
          {classroom ? (
            <>
              <header className="section-heading">
                <div>
                  <p className="kicker">Turma da prévia</p>
                  <h2 id="workspace-heading">{classroom.name}</h2>
                  <p className="muted">{isTeacher ? 'Aluno de teste vinculado à turma' : 'Perfil de aluno de teste'}</p>
                </div>
                {isTeacher && <button className="button secondary" onClick={(event) => open('assignment', event)}>Criar atividade</button>}
              </header>
              <h3 className="activity-heading">Atividades</h3>
              {assignment ? (
                <>
                  <ul className="assignment-list">
                    {assignments.map((item) => (
                      <li key={item.id}>
                        <button aria-current={item.id === assignment.id ? 'true' : undefined}
                          onClick={() => { setNotice(null); setView({ ...view, assignmentId: item.id }); }}>
                          <strong>{item.title}</strong>
                          <span>{assignmentStatus(item, visible.submissions.find(({ assignmentId }) => assignmentId === item.id))}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <AssignmentDetail key={`${view.actor.id}-${assignment.id}`} assignment={assignment}
                    submission={submission} isTeacher={isTeacher} apply={apply} />
                </>
              ) : <p className="muted note">{isTeacher ? 'Crie uma atividade de texto para esta turma.' : 'Aguardando a publicação da primeira atividade.'}</p>}
            </>
          ) : (
            <div className="start">
              <h2 id="workspace-heading">{isTeacher ? 'Comece pela turma' : 'Aguardando uma turma'}</h2>
              <p className="muted">{isTeacher
                ? 'Ao criar uma turma, o aluno de teste é vinculado automaticamente.'
                : 'As turmas criadas no perfil Professor aparecem aqui.'}</p>
              <ol className="preview-steps" aria-label="Roteiro da prévia">
                <li>Professor publica uma atividade</li>
                <li>Aluno envia uma resposta</li>
                <li>Professor revisa e publica o feedback</li>
              </ol>
            </div>
          )}
        </section>
      </div>

      {dialog && (
        <PreviewDialog opener={dialog.opener} onClose={() => setDialog(null)}
          title={{ reset: 'Reiniciar prévia?', classroom: 'Criar turma', assignment: 'Criar atividade' }[dialog.type]}>
          {(close) => {
            const cancel = <button className="button secondary" onClick={close} type="button">Cancelar</button>;
            if (dialog.type === 'reset') return (
              <>
                <p className="muted">As turmas, atividades, entregas e feedbacks desta sessão serão apagados.</p>
                <div className="actions">
                  {cancel}
                  <button className="button danger" onClick={() => {
                    setState(initialPreview());
                    setView({ actor: teacher });
                    setNotice({ message: 'Prévia reiniciada.' });
                    close();
                  }}>Apagar dados da prévia</button>
                </div>
              </>
            );
            const creatingClass = dialog.type === 'classroom';
            return (
              <TextForm fields={creatingClass ? classroomFields : assignmentFields}
                submitLabel={creatingClass ? 'Criar turma' : 'Salvar atividade como rascunho'}
                onSave={(values) => {
                  const errors = creatingClass
                    ? apply({ type: 'createClassroom', ...values }, 'Turma criada.',
                      (classroomId) => setView({ ...view, classroomId, assignmentId: null }))
                    : apply({ type: 'createAssignment', classroomId: classroom.id, ...values }, 'Rascunho da atividade salvo.',
                      (assignmentId) => setView({ ...view, classroomId: classroom.id, assignmentId }));
                  if (!errors) close();
                  return errors;
                }}>
                {cancel}
              </TextForm>
            );
          }}
        </PreviewDialog>
      )}
    </>
  );
}
