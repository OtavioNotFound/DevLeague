// Pure, deterministic pilot domain. This is NOT server authorization or persistence.
export const talentReviewer = {
  id: 'reviewer-a',
  tenantId: 'company-a',
  role: 'REVIEWER'
};
export const talentCandidate = { id: 'candidate-adult', role: 'CANDIDATE' };
export const initialTalent = () => ({
  workspaces: [],
  assessments: [],
  invitations: [],
  consents: [],
  submissions: [],
  feedback: []
});
export function talentView(state, actor) {
  const assessments = state.assessments.filter((a) =>
    actor.role === 'REVIEWER'
      ? a.tenantId === actor.tenantId
      : a.published &&
        state.invitations.some(
          (i) => i.assessmentId === a.id && i.candidateId === actor.id
        )
  );
  const ids = new Set(assessments.map((a) => a.id));
  const allowed = (id, candidateId) =>
    actor.role === 'CANDIDATE' ||
    state.consents.some(
      (c) => c.assessmentId === id && c.candidateId === candidateId && c.allowed
    );
  return {
    ...state,
    workspaces: state.workspaces.filter((w) =>
      actor.role === 'REVIEWER'
        ? w.tenantId === actor.tenantId
        : assessments.some((a) => a.tenantId === w.tenantId)
    ),
    assessments,
    invitations: state.invitations.filter(
      (i) =>
        ids.has(i.assessmentId) &&
        (actor.role === 'REVIEWER' || i.candidateId === actor.id)
    ),
    consents: state.consents.filter(
      (c) =>
        ids.has(c.assessmentId) &&
        (actor.role === 'REVIEWER' || c.candidateId === actor.id)
    ),
    submissions: state.submissions.filter(
      (s) =>
        ids.has(s.assessmentId) &&
        allowed(s.assessmentId, s.candidateId) &&
        (actor.role === 'REVIEWER' || s.candidateId === actor.id)
    ),
    feedback: state.feedback.filter(
      (f) =>
        ids.has(f.assessmentId) &&
        allowed(f.assessmentId, f.candidateId) &&
        (actor.role === 'REVIEWER' ||
          (f.candidateId === actor.id && f.published))
    )
  };
}
const validText = (v, max) =>
  typeof v === 'string' &&
  v.trim().length > 0 &&
  [...v].length <= max &&
  !v.includes('\0');
export function talentTransition(
  state,
  actor,
  action,
  makeId = () => crypto.randomUUID()
) {
  const deny = (message) => ({ error: message });
  const assessment = state.assessments.find(
    (a) => a.id === action.assessmentId
  );
  const reviewer =
    actor.role === 'REVIEWER' && assessment?.tenantId === actor.tenantId;
  const candidate =
    actor.role === 'CANDIDATE' &&
    assessment?.published &&
    state.invitations.some(
      (i) => i.assessmentId === assessment.id && i.candidateId === actor.id
    );
  const consent = state.consents.some(
    (c) =>
      c.assessmentId === assessment?.id &&
      c.candidateId ===
        (actor.role === 'CANDIDATE' ? actor.id : action.candidateId) &&
      c.allowed
  );
  const submission = state.submissions.find(
    (s) =>
      s.assessmentId === assessment?.id &&
      s.candidateId ===
        (actor.role === 'CANDIDATE' ? actor.id : action.candidateId)
  );
  if (action.type === 'workspace') {
    if (actor.role !== 'REVIEWER' || !validText(action.name, 160))
      return deny('Informe um nome válido como revisor da empresa.');
    if (state.workspaces.some((w) => w.tenantId === actor.tenantId))
      return deny('Esta empresa já possui um workspace.');
    return {
      state: {
        ...state,
        workspaces: [
          ...state.workspaces,
          { tenantId: actor.tenantId, name: action.name }
        ]
      }
    };
  }
  if (action.type === 'assessment') {
    if (
      actor.role !== 'REVIEWER' ||
      !state.workspaces.some((w) => w.tenantId === actor.tenantId)
    )
      return deny('Crie o workspace da empresa primeiro.');
    if (
      !validText(action.title, 160) ||
      !validText(action.instructions, 10000) ||
      !validText(action.criteria, 3000)
    )
      return deny('Preencha título, orientações e critérios.');
    const id = makeId();
    return {
      id,
      state: {
        ...state,
        assessments: [
          ...state.assessments,
          {
            id,
            tenantId: actor.tenantId,
            title: action.title,
            instructions: action.instructions,
            criteria: action.criteria,
            published: false
          }
        ]
      }
    };
  }
  if (!assessment) return deny('Avaliação indisponível.');
  if (action.type === 'publish') {
    if (!reviewer)
      return deny('Somente o revisor desta empresa pode publicar.');
    return {
      state: {
        ...state,
        assessments: state.assessments.map((a) =>
          a.id === assessment.id ? { ...a, published: true } : a
        )
      }
    };
  }
  if (action.type === 'invite') {
    if (
      !reviewer ||
      !assessment.published ||
      action.candidateId !== talentCandidate.id
    )
      return deny('Publique antes de convidar o candidato sintético.');
    if (
      state.invitations.some(
        (i) =>
          i.assessmentId === assessment.id &&
          i.candidateId === action.candidateId
      )
    )
      return deny('Convite já criado.');
    return {
      state: {
        ...state,
        invitations: [
          ...state.invitations,
          { assessmentId: assessment.id, candidateId: action.candidateId }
        ]
      }
    };
  }
  if (action.type === 'consent') {
    if (!candidate || typeof action.allowed !== 'boolean')
      return deny('Participação restrita ao candidato convidado.');
    const own = (x) =>
      x.assessmentId === assessment.id && x.candidateId === actor.id;
    return {
      state: {
        ...state,
        consents: [
          ...state.consents.filter((c) => !own(c)),
          {
            assessmentId: assessment.id,
            candidateId: actor.id,
            allowed: action.allowed
          }
        ],
        submissions: action.allowed
          ? state.submissions
          : state.submissions.filter((s) => !own(s)),
        feedback: action.allowed
          ? state.feedback
          : state.feedback.filter((f) => !own(f))
      }
    };
  }
  if (action.type === 'submit') {
    if (!candidate || !consent)
      return deny('Autorize a participação antes de enviar.');
    if (submission || !validText(action.body, 20000))
      return deny('A entrega já existe ou o texto é inválido.');
    return {
      state: {
        ...state,
        submissions: [
          ...state.submissions,
          {
            assessmentId: assessment.id,
            candidateId: actor.id,
            body: action.body
          }
        ]
      }
    };
  }
  if (action.type === 'feedback') {
    if (!reviewer || !consent || !submission || !validText(action.body, 10000))
      return deny('A revisão requer entrega e consentimento vigente.');
    const own = (f) =>
      f.assessmentId === assessment.id && f.candidateId === action.candidateId;
    if (state.feedback.some((f) => own(f) && f.published))
      return deny('Feedback já publicado.');
    return {
      state: {
        ...state,
        feedback: [
          ...state.feedback.filter((f) => !own(f)),
          {
            assessmentId: assessment.id,
            candidateId: action.candidateId,
            body: action.body,
            published: false
          }
        ]
      }
    };
  }
  if (action.type === 'release') {
    if (!reviewer || !consent || !submission)
      return deny('A publicação requer permissão e consentimento vigente.');
    const own = (f) =>
      f.assessmentId === assessment.id && f.candidateId === action.candidateId;
    if (!state.feedback.some(own))
      return deny('Salve o feedback antes de publicar.');
    return {
      state: {
        ...state,
        feedback: state.feedback.map((f) =>
          own(f) ? { ...f, published: true } : f
        )
      }
    };
  }
  return deny('Ação indisponível.');
}
