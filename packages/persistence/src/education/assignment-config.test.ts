import { describe, it, expect } from 'vitest';
import {
  assignmentConfig,
  repositoryUrl,
  projectDelivery,
  assess
} from './assignment-config.js';
describe('PI-EDU-002 typed assignments and assessment', () => {
  it('preserves the legacy exercise default and validates both types', () => {
    expect(assignmentConfig().type).toBe('coding_exercise');
    expect(assignmentConfig({ type: 'software_project' }).type).toBe(
      'software_project'
    );
    for (const c of [
      { type: 'judge' },
      { type: 'coding_exercise', unknown: 1 },
      { type: 'software_project', deadline: 'not-a-date' },
      { type: 'software_project', rubric: [{ name: 'a', maximumPoints: -1 }] }
    ])
      expect(() => assignmentConfig(c)).toThrow();
  });
  it('accepts public HTTPS repository references without proving ownership', () => {
    expect(repositoryUrl('https://github.com/example/project')).toBe(
      'https://github.com/example/project'
    );
    for (const u of [
      'javascript:alert(1)',
      'http://github.com/a/b',
      'https://github.com@evil.test/a/b',
      'https://github.com/a/b?token=x',
      'https://github.com/a/b/tree/main',
      'https://gitlab.com/a/../b',
      'https://github.com/a/b#x',
      'https://github.com/a/b%2Fc'
    ])
      expect(() => repositoryUrl(u)).toThrow();
    expect(() =>
      projectDelivery(
        JSON.stringify({
          repositoryUrl: 'https://github.com/a/b',
          reference: 'main; curl evil'
        })
      )
    ).toThrow();
  });
  it('calculates exact hundredths and rejects incomplete/out-of-range or fractional-cent grades', () => {
    const c = assignmentConfig({
      type: 'software_project',
      rubric: [
        { name: 'a', maximumPoints: 0.3 },
        { name: 'b', maximumPoints: 0.7 }
      ]
    });
    expect(
      assess(c, [{ awardedPoints: 0.1 }, { awardedPoints: 0.2 }]).totalPoints
    ).toBe(0.3);
    for (const scores of [
      [],
      [{ awardedPoints: -1 }, { awardedPoints: 0.2 }],
      [{ awardedPoints: 0.31 }, { awardedPoints: 0.2 }],
      [{ awardedPoints: 0.101 }, { awardedPoints: 0.2 }],
      [{ awardedPoints: NaN }, { awardedPoints: 0.2 }]
    ])
      expect(() => assess(c, scores)).toThrow();
  });
  it('bounds configuration and rejects ambiguous duplicate criterion names', () => {
    expect(() =>
      assignmentConfig({
        type: 'coding_exercise',
        milestones: Array.from({ length: 21 }, (_, i) => ({ name: String(i) }))
      })
    ).toThrow();
    expect(() =>
      assignmentConfig({
        type: 'software_project',
        rubric: [
          { name: 'x', maximumPoints: 1 },
          { name: 'x', maximumPoints: 1 }
        ]
      })
    ).toThrow();
  });
});
