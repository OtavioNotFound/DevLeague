const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function apiId(value) {
  if (!uuid.test(value))
    throw new Error('Use o identificador UUID fornecido pelo ambiente.');
  return value;
}
export class ApiError extends Error {
  constructor(status, code, requestId) {
    super(code);
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}
export function errorMessage(error) {
  if (error instanceof ApiError) {
    if (error.code === 'INVALID_API_RESPONSE')
      return 'O serviço enviou uma resposta inesperada. Atualize os dados para conferir o resultado antes de tentar novamente.';
    if (error.status === 401)
      return 'Sessão inválida ou expirada. Entre novamente.';
    if (error.code === 'USER_NOT_BOOTSTRAPPED')
      return 'Conclua seu cadastro no frontend original antes de acessar o piloto.';
    if (error.status === 403)
      return 'Sua conta precisa dos aceites vigentes e da declaração de 18 anos.';
    if (error.status === 404)
      return 'Recurso indisponível para sua conta. Confira o vínculo e a matrícula.';
    if (error.status === 409)
      return 'O recurso foi atualizado ou a entrega já existe. Atualize os dados antes de continuar.';
    if (error.status === 400) return 'Confira os campos e tente novamente.';
    return 'O serviço não respondeu como esperado. Tente atualizar os dados.';
  }
  return error instanceof TypeError
    ? 'Sem conexão com a API. Seu texto continua nesta tela; tente novamente quando a conexão voltar.'
    : error.message || 'Não foi possível concluir a ação.';
}
export function createEducationApi({
  baseUrl = '/api/v1',
  getToken,
  fetcher = fetch
}) {
  const base = baseUrl.replace(/\/$/, '');
  async function request(path, method = 'GET', body) {
    const token = await getToken();
    if (!token) throw new ApiError(401, 'UNAUTHORIZED');
    const response = await fetcher(base + path, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      redirect: 'error'
    });
    let payload = null;
    if (response.status !== 204) {
      try {
        payload = await response.json();
      } catch {
        throw new ApiError(
          response.ok ? 502 : response.status,
          'INVALID_API_RESPONSE',
          response.headers.get('x-request-id') || undefined
        );
      }
    }
    if (!response.ok)
      throw new ApiError(
        response.status,
        payload?.error?.code || 'HTTP_ERROR',
        payload?.error?.requestId
      );
    return payload;
  }
  const classroom = (s) =>
    `/education/organizations/${apiId(s.organizationId)}/classrooms/${apiId(s.classroomId)}`;
  const assignment = (s) =>
    `${classroom(s)}/assignments/${apiId(s.assignmentId)}`;
  const feedback = (s, studentId) =>
    `${assignment(s)}/submissions/${apiId(studentId)}/feedback`;
  return {
    request,
    me: () => request('/me'),
    workspace: () => request('/education/workspace'),
    createClassroom: (organizationId, name) =>
      request(
        `/education/organizations/${apiId(organizationId)}/classrooms`,
        'POST',
        { name }
      ),
    classroom: (s) => request(classroom(s)),
    enroll: (s, studentId) =>
      request(`${classroom(s)}/enrollments/${apiId(studentId)}`, 'PUT', {}),
    createAssignment: (s, content) =>
      request(`${classroom(s)}/assignments`, 'POST', content),
    saveAssignmentDraft: (s, version, content) =>
      request(`${assignment(s)}/draft`, 'PUT', { version, ...content }),
    publish: (s, version) =>
      request(`${assignment(s)}/publication`, 'PUT', { version }),
    assignment: (s) => request(assignment(s)),
    progress: (s) => request(`${classroom(s)}/progress`),
    submit: (s, version, body) =>
      request(`${assignment(s)}/submissions`, 'POST', { version, body }),
    saveStudentDraft: (s, version, body, milestones) =>
      request(`${assignment(s)}/student-draft`, 'PUT', {
        version,
        body,
        milestones
      }),
    submissions: (s) => request(`${assignment(s)}/submissions`),
    saveFeedback: (s, studentId, body, scores) =>
      request(feedback(s, studentId), 'PUT', {
        body,
        ...(scores !== undefined ? { scores } : {})
      }),
    publishFeedback: (s, studentId) =>
      request(`${feedback(s, studentId)}/publication`, 'PUT', {})
  };
}
