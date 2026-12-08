import { resolve } from 'node:path';

const databaseRef = 'pfyhseakxuhbcskauuii';
const competitiveGates = [
  'MATCH_LIFECYCLE_ENABLED',
  'MATCHMAKING_ENABLED',
  'COMPETITIVE_EXECUTION_ENABLED',
  'RANKED_MATCHMAKING_ENABLED'
] as const;

export function assertHostedPilotEnvironment(
  env: NodeJS.ProcessEnv = process.env,
  workingDirectory: string = process.cwd()
): void {
  if (
    env.VERCEL !== '1' ||
    env.VERCEL_ENV !== 'preview' ||
    env.DEVLEAGUE_HOSTED_PILOT !== 'true'
  ) {
    throw new Error('Only the authorized Vercel preview pilot may start this entrypoint.');
  }

  for (const name of competitiveGates) {
    if (env[name] !== 'false') {
      throw new Error('Competitive gates must be explicitly disabled.');
    }
  }

  let database: URL;
  try {
    database = new URL(env.DATABASE_URL || '');
  } catch {
    throw new Error('Only the approved development database in direct/session mode is allowed.');
  }

  let poolerUserMatchesProject = false;
  try {
    poolerUserMatchesProject = decodeURIComponent(database.username).endsWith(`.${databaseRef}`);
  } catch {
    poolerUserMatchesProject = false;
  }

  if (
    !['postgres:', 'postgresql:'].includes(database.protocol) ||
    database.pathname !== '/postgres' ||
    !database.password ||
    database.hash ||
    !['', '5432'].includes(database.port) ||
    !(
      database.hostname === `db.${databaseRef}.supabase.co` ||
      (database.hostname.endsWith('.pooler.supabase.com') && poolerUserMatchesProject)
    )
  ) {
    throw new Error('Only the approved development database in direct/session mode is allowed.');
  }

  env.DEVLEAGUE_DATABASE_CA_FILE = resolve(workingDirectory, 'supabase-ca.crt');
}
