import 'reflect-metadata';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import { PilotHttpModule } from './dist/hosting/pilot-http.module.js';
import { ApiExceptionFilter } from './dist/http/api-exception.filter.js';
import { requestIdMiddleware } from './dist/http/request-id.js';

// Fail closed outside the explicitly configured protected preview pilot.
if (
  process.env.VERCEL !== '1' ||
  process.env.VERCEL_ENV !== 'preview' ||
  process.env.DEVLEAGUE_HOSTED_PILOT !== 'true'
) {
  throw new Error(
    'Only the authorized Vercel preview pilot may start this entrypoint.'
  );
}
for (const name of [
  'MATCH_LIFECYCLE_ENABLED',
  'MATCHMAKING_ENABLED',
  'COMPETITIVE_EXECUTION_ENABLED',
  'RANKED_MATCHMAKING_ENABLED'
]) {
  if (process.env[name] !== 'false')
    throw new Error('Competitive gates must be explicitly disabled.');
}
const database = new URL(process.env.DATABASE_URL || '');
const ref = 'pfyhseakxuhbcskauuii';
if (
  !['postgres:', 'postgresql:'].includes(database.protocol) ||
  database.pathname !== '/postgres' ||
  !database.password ||
  database.hash ||
  !['', '5432'].includes(database.port) ||
  !(
    database.hostname === `db.${ref}.supabase.co` ||
    (database.hostname.endsWith('.pooler.supabase.com') &&
      decodeURIComponent(database.username).endsWith(`.${ref}`))
  )
) {
  throw new Error(
    'Only the approved development database in direct/session mode is allowed.'
  );
}
process.env.DEVLEAGUE_DATABASE_CA_FILE = fileURLToPath(
  new URL('./supabase-ca.crt', import.meta.url)
);
const app = await NestFactory.create(PilotHttpModule, { logger: false });
app.setGlobalPrefix('api/v1');
app.use(requestIdMiddleware);
app.useGlobalFilters(new ApiExceptionFilter());
app.use((_request, response, next) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
await app.listen(Number(process.env.PORT || 3000));
