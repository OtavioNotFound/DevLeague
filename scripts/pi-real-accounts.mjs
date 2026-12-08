import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
process.loadEnvFile('.env');
const require = createRequire(
  new URL('../apps/web-vite/package.json', import.meta.url)
);
const { createClient } = require('@supabase/supabase-js');
const auth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_TEST_ADMIN_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
let environment = await readFile('.env', 'utf8');
for (const role of ['TEACHER', 'STUDENT']) {
  const { data, error } = await auth.auth.admin.listUsers({
    page: 1,
    perPage: 1000
  });
  if (error) throw new Error('Admin account lookup failed: ' + error.status);
  let user = data.users.find((u) =>
    process.env['TEST_' + role + '_EMAIL']
      ? u.email === process.env['TEST_' + role + '_EMAIL']
      : u.app_metadata?.devleague_test_purpose === 'education-e2e' &&
        u.app_metadata?.devleague_test_role === role
  );
  const email =
    user?.email ||
    process.env['TEST_' + role + '_EMAIL'] ||
    'devleague-' +
      role.toLowerCase() +
      '-' +
      randomBytes(8).toString('hex') +
      '@example.com';
  let password = process.env['TEST_' + role + '_PASSWORD'];
  if (!user) {
    password = randomBytes(32).toString('base64url');
    const result = await auth.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: {
        devleague_test_purpose: 'education-e2e',
        devleague_test_role: role
      },
      user_metadata: {
        desired_username: 'dl_e2e_' + role.toLowerCase(),
        synthetic_adult: true
      }
    });
    if (result.error)
      throw new Error('Admin account creation failed: ' + result.error.status);
    user = result.data.user;
    console.log('Created dedicated', role);
  } else {
    if (user.app_metadata?.devleague_test_purpose !== 'education-e2e')
      throw new Error(
        'Existing account is not marked as dedicated test account'
      );
    if (!password)
      throw new Error('Existing dedicated account has no saved local password');
    if (!user.app_metadata.devleague_test_role) {
      const result = await auth.auth.admin.updateUserById(user.id, {
        app_metadata: { ...user.app_metadata, devleague_test_role: role }
      });
      if (result.error) throw new Error('Test account metadata update failed');
    }
    console.log('Reused dedicated', role);
  }
  for (const [key, value] of [
    ['TEST_' + role + '_EMAIL', email],
    ['TEST_' + role + '_PASSWORD', password]
  ]) {
    const pattern = new RegExp('^' + key + '=.*$', 'm');
    environment = pattern.test(environment)
      ? environment.replace(pattern, key + '=' + value)
      : environment + '\n' + key + '=' + value;
  }
  await writeFile('.env', environment + '\n');
}
console.log('Credentials stored only in ignored environment.');
