import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scenarios, simulateRequest } from './platform-api.js';

const [health, noSession] = scenarios;

test('PI-API-001 reproduz a resposta documentada de GET /health', () => {
  const expected = {
    request: 'GET /api/v1/health\nX-Request-Id: pi-api-001',
    source: '',
    response: 'HTTP 200 OK\nX-Request-Id: pi-api-001\n\n{\n  "status": "ok",\n  "service": "devleague-api"\n}'
  };

  assert.deepEqual(simulateRequest(health, ''), expected);
  assert.deepEqual(simulateRequest(health, ''), expected);
});

test('PI-API-001 reproduz o 401 e correlaciona X-Request-Id com o envelope', () => {
  const { request, response } = simulateRequest(noSession, '');
  const [headers, body] = response.split('\n\n');

  assert.equal(request, 'GET /api/v1/me\nX-Request-Id: pi-api-001');
  assert.equal(headers, 'HTTP 401 Unauthorized\nX-Request-Id: pi-api-001');
  assert.deepEqual(JSON.parse(body), {
    error: {
      code: 'UNAUTHORIZED',
      message: 'Bearer token ausente ou inválido.',
      requestId: 'pi-api-001',
      retryable: false
    }
  });
});

test('PI-API-001 conserva marcação como texto sem alterar a requisição ou resposta', () => {
  const source = '<strong data-preview>Texto literal</strong>\n{{ exemplo }}';
  assert.deepEqual(simulateRequest(health, source), {
    ...simulateRequest(health, ''),
    source
  });
});
