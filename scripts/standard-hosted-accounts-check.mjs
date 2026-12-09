// Real password authentication only; never creates users or changes passwords.
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';

const origin = 'https://pfyhseakxuhbcskauuii.supabase.co';
const file = process.env.HOSTED_ACCOUNTS_FILE;
if (!file) throw Error('Set HOSTED_ACCOUNTS_FILE to the private local account file.');
if ((await stat(file)).mode & 0o077)
  throw Error('Account file must not be accessible by group or other users.');
const accounts = parseEnv(await readFile(file, 'utf8'));
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!key) throw Error('Provide the development project publishable key locally.');
if (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_URL !== origin)
  throw Error('Refusing a different Supabase project.');
const roles = ['TEACHER', 'STUDENT'];
for (const role of roles) {
  for (const suffix of ['EMAIL', 'PASSWORD']) {
    if (!accounts[`TEST_${role}_${suffix}`])
      throw Error(`Missing private account field for ${role}.`);
  }
}
const results = [];
for (const role of roles) {
  try {
    const response = await fetch(origin + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: accounts[`TEST_${role}_EMAIL`],
        password: accounts[`TEST_${role}_PASSWORD`]
      }),
      signal: AbortSignal.timeout(30000)
    });
    const body = await response.json();
    const authenticated = response.ok && Boolean(body.access_token);
    // Only allow fixed labels in reports; never serialize Auth bodies/errors.
    const code = authenticated
      ? 'authenticated'
      : [
          'invalid_credentials',
          'email_not_confirmed',
          'over_request_rate_limit'
        ].includes(body.error_code)
        ? body.error_code
        : 'auth_request_failed';
    let logoutStatus = null;
    if (authenticated) {
      const logout = await fetch(origin + '/auth/v1/logout?scope=local', {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${body.access_token}` },
        signal: AbortSignal.timeout(30000)
      });
      logoutStatus = logout.status;
    }
    results.push({
      role,
      status: response.status,
      authenticated,
      code,
      logoutStatus
    });
  } catch {
    results.push({ role, authenticated: false, code: 'auth_check_unavailable' });
  }
}
const report = {
  checkedAt: new Date().toISOString(),
  project: 'pfyhseakxuhbcskauuii',
  authentication: results.every((r) => r.authenticated) ? 'PASS' : 'BLOCKED',
  workflowAcceptance: 'NOT_EXECUTED',
  results,
  note: 'Invalid credentials alone do not establish whether a user exists. Account existence requires a separate authorized administrative read.'
};
await mkdir('output/playwright/standard-hosted', { recursive: true });
await writeFile(
  'output/playwright/standard-hosted/accounts-report.json',
  JSON.stringify(report, null, 2) + '\n'
);
console.log(JSON.stringify(report, null, 2));
if (report.authentication !== 'PASS') process.exitCode = 2;
