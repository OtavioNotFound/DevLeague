import { activityState } from './activity-presentation.js';
export function homeDrafts(catalog, drafts) {
  return drafts.map(draft => ({ ...draft, problem: catalog.find(problem => problem.id === draft.problemId && problem.versionId === draft.problemVersionId) }))
    .filter(draft => draft.problem)
    .sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
}
export async function loadHomeEducation(api) {
  const workspace = await api.workspace();
  const membership = workspace.memberships.find(item => item.classrooms.length) || workspace.memberships[0];
  const classroom = membership?.classrooms[0];
  if (!classroom) return { membership, classroom: null, activities: [], reviews: null };
  const scope = { organizationId: membership.organizationId, classroomId: classroom.classroomId };
  if (membership.role !== 'TEACHER') {
    const progress = await api.progress(scope);
    return { membership, classroom, reviews: null, activities: progress.map(item => ({ id: item.assignmentId, title: item.title, deadline: item.configuration?.deadline, stateCode: activityState(item), state: item.feedbackReleasedAt ? 'Feedback disponível' : item.submittedAt ? 'Aguardando revisão' : 'Aguardando entrega' })) };
  }
  const detail = await api.classroom(scope);
  // There is no aggregated review-count endpoint. Avoid an N+1 request per activity.
  // Review queues are loaded when the teacher selects an assignment in Education.
  return { membership, classroom, reviews: null, activities: detail.assignments.map(item => ({ id: item.assignmentId, title: item.title, deadline: item.configuration?.deadline, stateCode: item.publishedAt ? 'published' : 'draft', state: item.publishedAt ? 'Publicada' : 'Rascunho' })) };
}
