// Disposable LOCAL TEST ISSUER. Never imported by AppModule or a production entrypoint.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const apiRequire = createRequire(
  new URL('../apps/api/package.json', import.meta.url)
);
export async function startFixture({
  databaseUrl = process.env.TEST_DATABASE_URL
} = {}) {
  if (process.env.NODE_ENV === 'production')
    throw new Error('Local fixture refuses production.');
  let target;
  try {
    target = new URL(databaseUrl);
  } catch {
    throw new Error('Disposable TEST_DATABASE_URL is required.');
  }
  if (
    !['postgres:', 'postgresql:'].includes(target.protocol) ||
    target.hostname !== '127.0.0.1' ||
    !target.port ||
    !target.username ||
    !/^[a-z0-9_]+_test(?:_[a-z0-9_]+)?$/.test(target.pathname.slice(1)) ||
    target.search ||
    target.hash
  )
    throw new Error(
      'Fixture requires a named disposable loopback test database.'
    );
  await import(apiRequire.resolve('reflect-metadata'));
  const { generateKeyPair, exportJWK, SignJWT, jwtVerify } = await import(
    apiRequire.resolve('jose')
  );
  const { NestFactory } = await import(apiRequire.resolve('@nestjs/core'));
  const { createDatabase, closeDatabase, migrate, UserStore } =
    await import('../packages/persistence/dist/index.js');
  const { privateKey, publicKey } = await generateKeyPair('ES256');
  const jwk = {
    ...(await exportJWK(publicKey)),
    kid: 'pi-fixture-ephemeral',
    alg: 'ES256',
    use: 'sig'
  };
  const accounts = Object.fromEntries(
    ['teacher', 'student', 'otherTeacher', 'otherStudent'].map((name) => [
      name,
      { subject: randomUUID(), email: `${name.toLowerCase()}@example.test` }
    ])
  );
  let issuer;
  async function sign(account, expiration = '5m') {
    return new SignJWT({ email_verified: true, role: 'authenticated' })
      .setProtectedHeader({ alg: 'ES256', kid: jwk.kid })
      .setIssuer(`${issuer}/auth/v1`)
      .setAudience('authenticated')
      .setSubject(account.subject)
      .setIssuedAt()
      .setExpirationTime(expiration)
      .sign(privateKey);
  }
  const user = (a) => ({
    id: a.subject,
    email: a.email,
    aud: 'authenticated',
    role: 'authenticated',
    created_at: '2026-12-08T00:00:00Z',
    app_metadata: {},
    user_metadata: {},
    identities: []
  });
  const authServer = createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin && /^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
      res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader(
      'Access-Control-Allow-Headers',
      'authorization, apikey, content-type, x-client-info, x-supabase-api-version'
    );
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    const send = (status, body) => {
      res.statusCode = status;
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };
    if (req.method === 'OPTIONS') return send(204);
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.endsWith('/.well-known/jwks.json'))
        return send(200, { keys: [jwk] });
      if (url.pathname === '/auth/v1/logout') return send(204);
      if (url.pathname === '/auth/v1/token' && req.method === 'POST') {
        let text = '';
        for await (const chunk of req) {
          text += chunk;
          if (text.length > 4096)
            return send(413, { message: 'Fixture payload limit' });
        }
        const input = JSON.parse(text);
        const account = Object.values(accounts).find((a) =>
          url.searchParams.get('grant_type') === 'refresh_token'
            ? input.refresh_token === `fixture:${a.subject}`
            : input.email === a.email && input.password === 'test-adult-only'
        );
        if (!account)
          return send(400, {
            error: 'invalid_grant',
            error_description: 'Synthetic fixture credentials invalid'
          });
        return send(200, {
          access_token: await sign(account),
          token_type: 'bearer',
          expires_in: 300,
          refresh_token: `fixture:${account.subject}`,
          user: user(account)
        });
      }
      if (url.pathname === '/auth/v1/user') {
        const { payload } = await jwtVerify(
          req.headers.authorization?.replace(/^Bearer /i, '') ?? '',
          publicKey,
          { issuer: `${issuer}/auth/v1`, audience: 'authenticated' }
        );
        const account = Object.values(accounts).find(
          (a) => a.subject === payload.sub
        );
        return send(
          account ? 200 : 401,
          account ? user(account) : { message: 'Unknown fixture account' }
        );
      }
      return send(404, { message: 'Fixture endpoint unavailable' });
    } catch {
      return send(401, { message: 'Invalid fixture session' });
    }
  });
  await new Promise((resolve, reject) => {
    authServer.once('error', reject);
    authServer.listen(0, '127.0.0.1', resolve);
  });
  issuer = `http://127.0.0.1:${authServer.address().port}`;
  Object.assign(process.env, {
    NODE_ENV: 'test',
    DATABASE_URL: databaseUrl,
    SUPABASE_URL: issuer,
    SUPABASE_AUTH_ISSUER: `${issuer}/auth/v1`,
    SUPABASE_JWKS_URL: `${issuer}/auth/v1/.well-known/jwks.json`,
    ALPHA_TERMS_VERSION: 'pi-fixture-v1',
    ALPHA_PRIVACY_VERSION: 'pi-fixture-v1',
    MATCH_LIFECYCLE_ENABLED: 'false',
    MATCHMAKING_ENABLED: 'false',
    COMPETITIVE_EXECUTION_ENABLED: 'false',
    RANKED_MATCHMAKING_ENABLED: 'false'
  });
  const db = createDatabase(databaseUrl, 3);
  let app;
  try {
    await migrate(db);
    const users = new UserStore(db),
      suffix = randomUUID().slice(0, 8);
    for (const [name, a] of Object.entries(accounts)) {
      a.id = (
        await users.bootstrap({
          authSubject: a.subject,
          username: `pi_${name}_${suffix}`
        })
      ).id;
      await users.recordAlphaConsents({
        authSubject: a.subject,
        termsVersion: 'pi-fixture-v1',
        privacyVersion: 'pi-fixture-v1',
        source: 'ASSISTED_ALPHA'
      });
    }
    const organizationId = randomUUID(),
      otherOrganizationId = randomUUID();
    await db`insert into devleague.education_organization (id,name) values (${organizationId},'Escola sintética A'),(${otherOrganizationId},'Escola sintética B')`;
    for (const [name, a] of Object.entries(accounts)) {
      const org = name.startsWith('other')
        ? otherOrganizationId
        : organizationId;
      const role = name.toLowerCase().includes('teacher')
        ? 'TEACHER'
        : 'STUDENT';
      await db`insert into devleague.education_membership (organization_id,user_id,role) values (${org},${a.id},${role})`;
    }
    const { AppModule } = await import('../apps/api/dist/app.module.js');
    const { ApiExceptionFilter } =
      await import('../apps/api/dist/http/api-exception.filter.js');
    const { requestIdMiddleware } =
      await import('../apps/api/dist/http/request-id.js');
    app = await NestFactory.create(AppModule, { logger: false });
    app.setGlobalPrefix('api/v1');
    app.use(requestIdMiddleware);
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl();
    return {
      origin,
      issuer,
      accounts,
      organizationId,
      otherOrganizationId,
      db,
      sign: (name, expiration = '5m') => sign(accounts[name], expiration),
      close: async () => {
        await app.close();
        await closeDatabase(db);
        await new Promise((r) => authServer.close(r));
      }
    };
  } catch (error) {
    if (app) await app.close();
    await closeDatabase(db);
    await new Promise((r) => authServer.close(r));
    throw error;
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const fixture = await startFixture();
  Object.assign(process.env, {
    VITE_AUTH_FIXTURE_MODE: 'true',
    VITE_SUPABASE_URL: fixture.issuer,
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture_only',
    PI_API_PROXY_TARGET: fixture.origin
  });
  const viteRequire = createRequire(
    new URL('../apps/web-vite/package.json', import.meta.url)
  );
  const { createServer: createVite } = await import(
    viteRequire.resolve('vite')
  );
  const vite = await createVite({
    root: fileURLToPath(new URL('../apps/web-vite', import.meta.url)),
    server: { middlewareMode: true, hmr: false }
  });
  const web=createServer((request,response)=>vite.middlewares(request,response));
  await new Promise((resolve,reject)=>{web.once('error',reject);web.listen(5173,'127.0.0.1',resolve);});
  console.log(
    'FIXTURE LOCAL · autenticação sintética, sem Supabase hospedado. UI: http://127.0.0.1:5173'
  );
  console.log(
    'Contas adultas sintéticas: teacher@example.test / student@example.test. Senha de teste: test-adult-only'
  );
  console.log(
    'Gates competitivos fechados. Ctrl+C encerra os servidores; dados ficam apenas no banco descartável informado.'
  );
  let closing = false;
  const close = async () => {
    if (closing) return;
    closing = true;
    await new Promise(resolve=>web.close(resolve));
    await vite.close();
    await fixture.close();
  };
  process.on('SIGTERM', () => {
    close().then(() => process.exit(0));
  });
  process.on('SIGINT', () => {
    close().then(() => process.exit(0));
  });
}
