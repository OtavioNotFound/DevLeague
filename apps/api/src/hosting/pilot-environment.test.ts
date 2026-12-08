import { describe, expect, it } from 'vitest';
import { assertHostedPilotEnvironment } from './pilot-environment.js';

const validEnvironment = (): NodeJS.ProcessEnv => ({
  VERCEL: '1',
  VERCEL_ENV: 'preview',
  DEVLEAGUE_HOSTED_PILOT: 'true',
  MATCH_LIFECYCLE_ENABLED: 'false',
  MATCHMAKING_ENABLED: 'false',
  COMPETITIVE_EXECUTION_ENABLED: 'false',
  RANKED_MATCHMAKING_ENABLED: 'false',
  DATABASE_URL: 'postgresql://pilot:synthetic@db.pfyhseakxuhbcskauuii.supabase.co:5432/postgres?sslmode=require'
});

describe('Vercel hosted pilot runtime boundary', () => {
  it('allows only the explicitly configured development preview and pins the public CA path', () => {
    const env = validEnvironment();
    assertHostedPilotEnvironment(env, '/tmp/devleague-api');
    expect(env.DEVLEAGUE_DATABASE_CA_FILE).toBe('/tmp/devleague-api/supabase-ca.crt');
  });

  it.each([
    ['outside Vercel', { VERCEL: undefined }],
    ['production', { VERCEL_ENV: 'production' }],
    ['missing pilot flag', { DEVLEAGUE_HOSTED_PILOT: undefined }],
    ['ranked enabled', { RANKED_MATCHMAKING_ENABLED: 'true' }],
    ['matchmaking enabled', { MATCHMAKING_ENABLED: 'true' }]
  ])('fails closed for %s', (_case, override) => {
    const env = { ...validEnvironment(), ...override } as NodeJS.ProcessEnv;
    expect(() => assertHostedPilotEnvironment(env)).toThrow();
  });

  it.each([
    ['unapproved project', 'postgresql://pilot:synthetic@db.other.supabase.co:5432/postgres'],
    ['wrong database', 'postgresql://pilot:synthetic@db.pfyhseakxuhbcskauuii.supabase.co:5432/other'],
    ['unsupported port', 'postgresql://pilot:synthetic@db.pfyhseakxuhbcskauuii.supabase.co:6543/postgres'],
    ['missing password', 'postgresql://pilot@db.pfyhseakxuhbcskauuii.supabase.co:5432/postgres']
  ])('rejects %s', (_case, url) => {
    const env = { ...validEnvironment(), DATABASE_URL: url };
    expect(() => assertHostedPilotEnvironment(env)).toThrow(
      'Only the approved development database in direct/session mode is allowed.'
    );
  });
});


describe('Render hosted pilot runtime boundary', () => {
  const renderEnvironment = (): NodeJS.ProcessEnv => ({
    ...validEnvironment(),
    VERCEL: undefined,
    VERCEL_ENV: undefined,
    RENDER: 'true',
    DEVLEAGUE_RENDER_PILOT: 'true',
    RENDER_GIT_BRANCH: 'hosting/render-pilot',
    RENDER_SERVICE_TYPE: 'web'
  });
  it('allows the explicitly authorized Render development service', () => {
    expect(() => assertHostedPilotEnvironment(renderEnvironment())).not.toThrow();
  });
  it.each([
    { DEVLEAGUE_RENDER_PILOT: undefined },
    { RENDER_GIT_BRANCH: 'main' },
    { RENDER_SERVICE_TYPE: 'worker' },
    { MATCH_LIFECYCLE_ENABLED: 'true' },
    { DATABASE_URL: 'postgresql://pilot:synthetic@db.other.supabase.co:5432/postgres' }
  ])('fails closed for invalid Render settings', (override) => {
    expect(() => assertHostedPilotEnvironment({ ...renderEnvironment(), ...override })).toThrow();
  });
});
