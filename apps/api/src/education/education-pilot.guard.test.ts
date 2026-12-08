import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EducationPilotGuard } from './education-pilot.guard.js';
afterEach(() => vi.unstubAllEnvs());
beforeEach(() => {
  // Render's real environment is present while this suite runs on the Render
  // build worker. Keep Vercel-specific cases isolated from those host flags.
  vi.stubEnv('RENDER', '');
  vi.stubEnv('DEVLEAGUE_RENDER_PILOT', '');
  vi.stubEnv('RENDER_GIT_BRANCH', '');
  vi.stubEnv('RENDER_SERVICE_TYPE', '');
});
describe('Education hosting boundary', () => {
  it('preserves local pilot access', () => {
    vi.stubEnv('NODE_ENV', 'test');
    expect(new EducationPilotGuard().canActivate()).toBe(true);
  });
  it.each([
    ['production', 'true', '1'],
    ['preview', '', '1'],
    ['preview', 'true', ''],
    ['', 'true', '1']
  ])(
    'denies production without the exact authorized host context (%s %s %s)',
    (context, consent, vercel) => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('VERCEL_ENV', context);
      vi.stubEnv('DEVLEAGUE_HOSTED_PILOT', consent);
      vi.stubEnv('VERCEL', vercel);
      expect(() => new EducationPilotGuard().canActivate()).toThrow();
    }
  );
  it('permits only the locally authorized Vercel preview context', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', 'preview');
    vi.stubEnv('DEVLEAGUE_HOSTED_PILOT', 'true');
    vi.stubEnv('VERCEL', '1');
    expect(new EducationPilotGuard().canActivate()).toBe(true);
  });
});


it('allows only the explicitly authorized Render pilot in production runtime mode', () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('VERCEL', '');
  vi.stubEnv('RENDER', 'true');
  vi.stubEnv('DEVLEAGUE_HOSTED_PILOT', 'true');
  vi.stubEnv('DEVLEAGUE_RENDER_PILOT', 'true');
  vi.stubEnv('RENDER_GIT_BRANCH', 'hosting/render-pilot');
  vi.stubEnv('RENDER_SERVICE_TYPE', 'web');
  expect(new EducationPilotGuard().canActivate()).toBe(true);
  vi.stubEnv('RENDER_GIT_BRANCH', 'main');
  expect(() => new EducationPilotGuard().canActivate()).toThrow();
});
