import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const wt = fileURLToPath(new URL('../', import.meta.url));
const req = createRequire(wt + '/apps/api/package.json'),
  viteReq = createRequire(wt + '/apps/web-vite/package.json');
if (process.env.NODE_ENV === 'production')
  throw Error('Local development only');
process.loadEnvFile(wt + '/apps/api/.env');
const remoteUrl = process.env.DATABASE_URL?.trim();
const databaseUrl = remoteUrl || process.env.TEST_DATABASE_URL;
const url = new URL(databaseUrl);
const remote = !!remoteUrl;
if (remote) {
  const ref = 'pfyhseakxuhbcskauuii',
    user = decodeURIComponent(url.username);
  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    url.pathname !== '/postgres' ||
    !url.password ||
    url.hash ||
    !['', '5432'].includes(url.port) ||
    !(
      url.hostname === `db.${ref}.supabase.co` ||
      (url.hostname.endsWith('.pooler.supabase.com') &&
        user.endsWith('.' + ref))
    )
  )
    throw Error(
      'Only the explicitly authorized Supabase development project and session/direct mode are permitted.'
    );
  process.env.ALLOW_REMOTE_DATABASE = 'true';
  process.env.DEVLEAGUE_DATABASE_CA_FILE = wt + '/apps/api/supabase-ca.crt';
} else if (
  url.hostname !== '127.0.0.1' ||
  !url.port ||
  !url.username ||
  !/_test(?:_|$)/.test(url.pathname) ||
  url.search ||
  url.hash
)
  throw Error('Disposable loopback TEST_DATABASE_URL required');
Object.assign(process.env, {
  NODE_ENV: 'development',
  DATABASE_URL: databaseUrl,
  MATCH_LIFECYCLE_ENABLED: 'false',
  MATCHMAKING_ENABLED: 'false',
  COMPETITIVE_EXECUTION_ENABLED: 'false',
  RANKED_MATCHMAKING_ENABLED: 'false'
});
await import(req.resolve('reflect-metadata'));
const { NestFactory } = await import(req.resolve('@nestjs/core'));
const { AppModule } = await import(wt + '/apps/api/dist/app.module.js');
const api = await NestFactory.create(AppModule, { logger: false });
api.setGlobalPrefix('api/v1');
const { ApiExceptionFilter } = await import(
  wt + '/apps/api/dist/http/api-exception.filter.js'
);
const { requestIdMiddleware } = await import(
  wt + '/apps/api/dist/http/request-id.js'
);
api.use(requestIdMiddleware);
api.useGlobalFilters(new ApiExceptionFilter());
const { DatabaseService } = await import(
  wt + '/apps/api/dist/database/database.service.js'
);
if (!(await api.get(DatabaseService).checkReadiness()).ready) {
  await api.close();
  throw Error('Database readiness failed; no fallback or credential logging.');
}
await api.listen(0, '127.0.0.1');
Object.assign(process.env, {
  PI_API_PROXY_TARGET: await api.getUrl(),
  VITE_AUTH_FIXTURE_MODE: 'false'
});
const { createServer } = await import(viteReq.resolve('vite'));
const vite = await createServer({
  root: wt + '/apps/web-vite',
  server: { host: '127.0.0.1', port: 5175, strictPort: true }
});
await vite.listen();
console.log(
  `DevLeague: http://127.0.0.1:5175/education · Auth Supabase; banco ${remote ? 'Supabase de desenvolvimento com TLS verificado' : 'local descartável'}. Sem grants de professor automáticos.`
);
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  await vite.close();
  await api.close();
}
process.on('SIGINT', () => close().then(() => process.exit(0)));
process.on('SIGTERM', () => close().then(() => process.exit(0)));
