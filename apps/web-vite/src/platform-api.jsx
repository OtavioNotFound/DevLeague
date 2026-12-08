import React, { useState } from 'react';
import { HighlightedCode } from './ui.jsx';
import {
  apiBase,
  fetchExample,
  curlExample,
  scenarios,
  simulateRequest
} from './platform-api.js';

const startApi = [
  'pnpm --config.verify-deps-before-run=false --filter @devleague/api... run build',
  'env -u DATABASE_URL -u REDIS_URL PORT=3001 \\',
  '  MATCH_LIFECYCLE_ENABLED=false MATCHMAKING_ENABLED=false \\',
  '  COMPETITIVE_EXECUTION_ENABLED=false RANKED_MATCHMAKING_ENABLED=false \\',
  '  node apps/api/dist/main.js'
].join('\n');

function CodeBlock({ children }) {
  const [copied, setCopied] = useState('');
  return (
    <div>
      <button
        type="button"
        className="button quiet"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(children);
            setCopied('Copiado.');
          } catch {
            setCopied('Selecione e copie o texto abaixo.');
          }
        }}
      >
        Copiar exemplo
      </button>
      <span role="status">{copied}</span>
      <pre className="api-code">
        <HighlightedCode>{children}</HighlightedCode>
      </pre>
    </div>
  );
}

function Playground() {
  const [scenario, setScenario] = useState(scenarios[0]);
  const [source, setSource] = useState('');
  const [result, setResult] = useState(null);

  function submit(event) {
    event.preventDefault();
    setResult(simulateRequest(scenario, source));
  }

  return (
    <section className="api-section" aria-labelledby="playground-title">
      <h2 id="playground-title">Playground simulado</h2>
      <p className="muted">
        As fixtures reproduzem exemplos fixos. A simulação funciona localmente
        no navegador, inclusive com a API desligada.
      </p>
      <div className="api-columns">
        <form className="text-form api-form" onSubmit={submit}>
          <div className="field">
            <label htmlFor="api-case">Requisição simulada</label>
            <select
              id="api-case"
              value={scenario.id}
              onChange={(event) => {
                setScenario(
                  scenarios.find((item) => item.id === event.target.value)
                );
                setResult(null);
              }}
            >
              {scenarios.map((item) => (
                <option key={item.id} value={item.id}>
                  GET {item.path} · {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="api-source">Código de exemplo (opcional)</label>
            <textarea
              id="api-source"
              rows={4}
              maxLength={4000}
              value={source}
              spellCheck={false}
              aria-describedby="api-source-hint"
              onChange={(event) => {
                setSource(event.target.value);
                setResult(null);
              }}
            />
            <p id="api-source-hint" className="muted">
              Até 4.000 caracteres. O texto aparece somente na prévia, sem
              execução ou envio, e não faz parte da requisição HTTP.
            </p>
          </div>
          <div className="actions">
            <button type="submit" className="button primary">
              Simular requisição
            </button>
          </div>
        </form>
        <div className="api-result">
          <h3>Resultado simulado</h3>
          <p role="status" className="muted">
            {result
              ? `Fixture exibida: HTTP ${scenario.status} ${scenario.statusText}.`
              : 'Selecione um cenário e simule a requisição.'}
          </p>
          {result && (
            <>
              <h4>Requisição simulada</h4>
              <CodeBlock>{result.request}</CodeBlock>
              <h4>Resposta simulada</h4>
              <CodeBlock>{result.response}</CodeBlock>
              {result.source && (
                <>
                  <h4>Prévia do texto inserido</h4>
                  <CodeBlock>{result.source}</CodeBlock>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function PlatformApi() {
  return (
    <article className="api-portal">
      <header className="page-intro">
        <div>
          <p className="kicker">Platform API</p>
          <h1>Desenvolvedores</h1>
          <p className="lead">
            Consulte o contrato HTTP local do DevLeague e reproduza os exemplos
            no playground.
          </p>
        </div>
        <aside className="preview-note">
          <strong>Piloto acadêmico local</strong>
          <p>
            O contrato de execução pública externa fica para uma etapa futura.
          </p>
        </aside>
      </header>
      <nav className="document-nav" aria-label="Nesta documentação">
        <a href="#quickstart-title">Começar</a>
        <a href="#playground-title">Playground simulado</a>
      </nav>
      <section className="api-section" aria-labelledby="quickstart-title">
        <h2 id="quickstart-title">Quickstart · API real</h2>
        <p className="muted">
          Com Node.js 24+, pnpm 11.16.0 e as dependências já disponíveis, rode{' '}
          <code>pnpm --config.verify-deps-before-run=false run dev:pi</code> na
          raiz para abrir este portal. Em outro terminal, compile e inicie a API
          real:
        </p>
        <CodeBlock>{startApi}</CodeBlock>
        <p className="muted">
          Salve o exemplo como <code>quickstart.mjs</code> e rode{' '}
          <code>node quickstart.mjs</code>. Ele usa a base{' '}
          <code>{apiBase}</code> e dispensa sessão, banco e Redis para os dois
          casos abaixo.
        </p>
        <CodeBlock>{fetchExample}</CodeBlock>
        <h3>Exemplos cURL · API interna local</h3>
        <CodeBlock>{curlExample}</CodeBlock>
        <h3>Respostas previstas pelo contrato</h3>
        <div className="api-columns">
          {scenarios.map((scenario) => {
            const example = simulateRequest(scenario, '');
            return (
              <div className="api-example" key={scenario.id}>
                <h4>{scenario.label}</h4>
                <CodeBlock>{example.request}</CodeBlock>
                <CodeBlock>{example.response}</CodeBlock>
              </div>
            );
          })}
        </div>
        <p className="muted">
          <code>GET /health</code> verifica o processo. Use{' '}
          <code>GET /health/ready</code> para consultar a disponibilidade do
          PostgreSQL. Em <code>GET /me</code>, o servidor exige um Bearer JWT
          válido e resolve o perfil pela identidade da sessão. Em erros, use{' '}
          <code>error.code</code> para tratar o caso e{' '}
          <code>error.requestId</code> para correlacionar a resposta com{' '}
          <code>X-Request-Id</code>.
        </p>
      </section>
      <Playground />
    </article>
  );
}
