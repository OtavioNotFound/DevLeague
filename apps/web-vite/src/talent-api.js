import { createEducationApi, apiId } from './education-api.js';
export function createTalentApi(options) {
  const { request } = createEducationApi(options),
    base = (s) =>
      `/talent/companies/${apiId(s.companyId)}/assessments/${apiId(s.assessmentId)}`;
  return {
    me: () => request('/me'),
    workspace: () => request('/talent/workspace'),
    createCompany: (name) => request('/talent/companies', 'POST', { name }),
    createAssessment: (companyId, body) =>
      request(
        `/talent/companies/${apiId(companyId)}/assessments`,
        'POST',
        body
      ),
    publish: (s) => request(`${base(s)}/publication`, 'PUT', {}),
    invite: (s, id) =>
      request(`${base(s)}/invitations/${apiId(id)}`, 'PUT', {}),
    read: (s) => request(base(s)),
    consent: (s, allowed) => request(`${base(s)}/consent`, 'PUT', { allowed }),
    submit: (s, body) => request(`${base(s)}/submissions`, 'POST', { body }),
    reviews: (s) => request(`${base(s)}/submissions`),
    feedback: (s, id, body) =>
      request(`${base(s)}/submissions/${apiId(id)}/feedback`, 'PUT', { body }),
    release: (s, id) =>
      request(
        `${base(s)}/submissions/${apiId(id)}/feedback/publication`,
        'PUT',
        {}
      )
  };
}
