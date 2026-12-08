export const teacher = { role: 'teacher', id: 'professor-demo' };
export const student = { role: 'student', id: 'aluno-demo' };
export const limits = { name: 80, title: 100, instructions: 2000, answer: 4000, feedback: 2000 };

export function initialPreview() {
  return { classrooms: [], assignments: [], submissions: [], nextId: 1 };
}

function validate(fields, action) {
  const values = {};
  const errors = {};
  for (const [field, label] of Object.entries(fields)) {
    const value = typeof action[field] === 'string' ? action[field].trim() : '';
    if (!value) errors[field] = `Preencha ${label}.`;
    else if (value.length > limits[field]) errors[field] = `Use até ${limits[field]} caracteres.`;
    values[field] = value;
  }
  return { values, errors };
}

function denied(message) {
  return { errors: { form: message } };
}

function added(state, collection, record) {
  const id = state.nextId;
  return {
    id,
    state: {
      ...state,
      nextId: id + 1,
      [collection]: [...state[collection], { ...record, id }]
    }
  };
}

function updated(state, collection, id, changes) {
  return {
    state: {
      ...state,
      [collection]: state[collection].map((record) => record.id === id ? { ...record, ...changes } : record)
    }
  };
}

export function transition(state, actor, action) {
  const isTeacher = actor.role === teacher.role && actor.id === teacher.id;
  if (action.type === 'createClassroom') {
    if (!isTeacher) return denied('Selecione o perfil Professor para criar uma turma.');
    const { values, errors } = validate({ name: 'o nome da turma' }, action);
    if (Object.keys(errors).length) return { errors };
    return added(state, 'classrooms', { ...values, studentId: student.id });
  }

  const classroom = state.classrooms.find(({ id }) => id === action.classroomId);
  if (!classroom) return denied('Selecione uma turma disponível.');
  if (action.type === 'createAssignment') {
    if (!isTeacher) return denied('Selecione o perfil Professor para criar uma atividade.');
    const { values, errors } = validate({ title: 'o título', instructions: 'o enunciado' }, action);
    if (Object.keys(errors).length) return { errors };
    return added(state, 'assignments', { ...values, classroomId: classroom.id, published: false });
  }

  const assignment = state.assignments.find(({ id, classroomId }) =>
    id === action.assignmentId && classroomId === classroom.id
  );
  if (!assignment) return denied('Selecione uma atividade dessa turma.');
  if (action.type === 'publishAssignment') {
    if (!isTeacher) return denied('Selecione o perfil Professor para publicar a atividade.');
    if (assignment.published) return denied('A atividade já foi publicada.');
    const { errors } = validate({ title: 'o título', instructions: 'o enunciado' }, assignment);
    if (Object.keys(errors).length) return { errors };
    return updated(state, 'assignments', assignment.id, { published: true });
  }

  if (!assignment.published) return denied('Publique a atividade antes de registrar uma entrega.');
  const submission = state.submissions.find(({ assignmentId, studentId }) =>
    assignmentId === assignment.id && studentId === classroom.studentId
  );
  if (action.type === 'submitAnswer') {
    if (actor.role !== 'student' || actor.id !== classroom.studentId) {
      return denied('Use o perfil do aluno vinculado à turma para enviar a entrega.');
    }
    if (submission) return denied('Já existe uma entrega para esta atividade.');
    const { values, errors } = validate({ answer: 'a resposta' }, action);
    if (Object.keys(errors).length) return { errors };
    return added(state, 'submissions', {
      ...values, assignmentId: assignment.id, studentId: actor.id, feedback: null
    });
  }

  if (action.type === 'saveFeedback' || action.type === 'releaseFeedback') {
    if (!isTeacher) return denied('Selecione o perfil Professor para revisar a entrega.');
    if (!submission) return denied('Aguarde uma entrega para registrar o feedback.');
    if (submission.feedback?.released) return denied('O feedback já foi publicado.');
    if (action.type === 'releaseFeedback') {
      if (!submission.feedback) return denied('Salve um rascunho antes de publicar o feedback.');
      return updated(state, 'submissions', submission.id, {
        feedback: { ...submission.feedback, released: true }
      });
    }
    const { values, errors } = validate({ feedback: 'o feedback' }, action);
    if (Object.keys(errors).length) return { errors };
    return updated(state, 'submissions', submission.id, {
      feedback: { text: values.feedback, released: false }
    });
  }

  return denied('Esta ação está indisponível na prévia.');
}

export function viewPreview(state, actor) {
  if (actor.role === teacher.role && actor.id === teacher.id) return state;
  const classrooms = state.classrooms.filter(({ studentId }) => actor.role === 'student' && studentId === actor.id);
  const assignments = state.assignments.filter(({ classroomId, published }) =>
    published && classrooms.some(({ id }) => id === classroomId)
  );
  const submissions = state.submissions.filter(({ studentId, assignmentId }) =>
    studentId === actor.id && assignments.some(({ id }) => id === assignmentId)
  ).map((submission) => ({
    ...submission,
    feedback: submission.feedback?.released ? submission.feedback : null
  }));
  return { classrooms, assignments, submissions };
}
