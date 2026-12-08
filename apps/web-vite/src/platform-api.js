export const apiBase = 'http://localhost:3001/api/v1';
export const requestId = 'pi-api-001';

export const scenarios = [
  {
    id: 'health',
    label: 'Disponibilidade da API',
    path: '/health',
    status: 200,
    statusText: 'OK',
    body: { status: 'ok', service: 'devleague-api' }
  },
  {
    id: 'me-no-session',
    label: 'Perfil sem sessão',
    path: '/me',
    status: 401,
    statusText: 'Unauthorized',
    body: {
      error: {
        code: 'UNAUTHORIZED',
        message: 'Bearer token ausente ou inválido.',
        requestId,
        retryable: false
      }
    }
  }
];

export function simulateRequest(scenario, source) {
  return {
    request: `GET /api/v1${scenario.path}\nX-Request-Id: ${requestId}`,
    source,
    response: `HTTP ${scenario.status} ${scenario.statusText}\nX-Request-Id: ${requestId}\n\n${JSON.stringify(scenario.body, null, 2)}`
  };
}

export const fetchExample = `// Execute com Node.js 24+.
const base = '${apiBase}';

for (const path of ['/health', '/me']) {
  const response = await fetch(base + path, {
    headers: { 'X-Request-Id': '${requestId}' }
  });
  const body = await response.json();

  if (response.ok) {
    console.log(response.status, body);
  } else {
    const { code, message, requestId, retryable } = body.error;
    console.log(response.status, { code, message, requestId, retryable });
  }
}`;

export const curlExample = `# API interna local; nenhuma execução de código.
curl -i -H 'X-Request-Id: pi-api-001' http://localhost:3001/api/v1/health
curl -i -H 'X-Request-Id: pi-api-001' http://localhost:3001/api/v1/me`;
