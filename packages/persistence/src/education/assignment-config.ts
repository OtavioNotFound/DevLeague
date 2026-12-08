import { StoreRuleError } from '../postgres/store-errors.js';
export interface AssignmentConfig {
  type: 'coding_exercise' | 'software_project';
  description: string;
  deadline: string | null;
  language: string;
  starterCode: string;
  examples: string;
  expectedBehavior: string;
  requirements: string;
  technologies: string;
  deliverables: string;
  milestones: { name: string; description: string; deadline: string | null }[];
  rubric: { name: string; description: string; maximumPoints: number }[];
}
export function invalid(): never {
  throw new StoreRuleError(
    'EDUCATION_INVALID_TEXT',
    'Invalid Education configuration or deliverable.'
  );
}
function text(v: unknown, max = 10000): string {
  if (
    typeof v !== 'string' ||
    Array.from(v).length > max ||
    /[\uD800-\uDFFF]/u.test(v) ||
    v.includes('\0')
  )
    invalid();
  return v;
}
function date(v: unknown): string | null {
  if (v === null) return null;
  if (
    typeof v !== 'string' ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v) ||
    !Number.isFinite(Date.parse(v)) ||
    new Date(v).toISOString() !== v
  )
    invalid();
  return v;
}
function object(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) invalid();
  return v as Record<string, unknown>;
}
export function assignmentConfig(value?: unknown): AssignmentConfig {
  if (value === undefined)
    return {
      type: 'coding_exercise',
      description: '',
      deadline: null,
      language: 'plaintext',
      starterCode: '',
      examples: '',
      expectedBehavior: '',
      requirements: '',
      technologies: '',
      deliverables: '',
      milestones: [],
      rubric: []
    };
  const v = object(value),
    allowed = [
      'type',
      'description',
      'deadline',
      'language',
      'starterCode',
      'examples',
      'expectedBehavior',
      'requirements',
      'technologies',
      'deliverables',
      'milestones',
      'rubric'
    ];
  if (
    Object.keys(v).some((k) => !allowed.includes(k)) ||
    !['coding_exercise', 'software_project'].includes(String(v.type))
  )
    invalid();
  const config = assignmentConfig();
  config.type = v.type as AssignmentConfig['type'];
  for (const k of [
    'description',
    'language',
    'starterCode',
    'examples',
    'expectedBehavior',
    'requirements',
    'technologies',
    'deliverables'
  ] as const)
    config[k] = text(v[k] ?? config[k], k === 'language' ? 80 : 10000);
  config.deadline = date(v.deadline ?? null);
  if (
    !Array.isArray(v.milestones ?? []) ||
    ((v.milestones ?? []) as unknown[]).length > 20 ||
    !Array.isArray(v.rubric ?? []) ||
    ((v.rubric ?? []) as unknown[]).length > 20
  )
    invalid();
  config.milestones = ((v.milestones ?? []) as unknown[]).map((m) => {
    const x = object(m);
    const name = text(x.name, 160);
    if (
      !name.trim() ||
      Object.keys(x).some(
        (k) => !['name', 'description', 'deadline'].includes(k)
      )
    )
      invalid();
    return {
      name,
      description: text(x.description ?? '', 2000),
      deadline: date(x.deadline ?? null)
    };
  });
  config.rubric = ((v.rubric ?? []) as unknown[]).map((r) => {
    const x = object(r),
      name = text(x.name, 160),
      p = x.maximumPoints;
    if (
      !name.trim() ||
      typeof p !== 'number' ||
      !Number.isFinite(p) ||
      p <= 0 ||
      p > 1000 ||
      Math.abs(p * 100 - Math.round(p * 100)) > 1e-7 ||
      Object.keys(x).some(
        (k) => !['name', 'description', 'maximumPoints'].includes(k)
      )
    )
      invalid();
    return {
      name,
      description: text(x.description ?? '', 2000),
      maximumPoints: p
    };
  });
  if (
    new Set(config.milestones.map((x) => x.name)).size !==
      config.milestones.length ||
    new Set(config.rubric.map((x) => x.name)).size !== config.rubric.length
  )
    invalid();
  if (JSON.stringify(config).length > 40000) invalid();
  return config;
}
export function repositoryUrl(value: unknown): string {
  const raw = text(value, 500);
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    invalid();
  }
  if (
    u.protocol !== 'https:' ||
    u.username ||
    u.password ||
    u.port ||
    u.search ||
    u.hash ||
    !['github.com', 'gitlab.com', 'bitbucket.org'].includes(u.hostname) ||
    !/^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\.git)?$/.test(u.pathname) ||
    u.pathname.split('/').some((p) => p === '.' || p === '..')
  )
    invalid();
  return u.href;
}
export function projectDelivery(body: string) {
  let v: Record<string, unknown>;
  try {
    v = object(JSON.parse(body));
  } catch {
    invalid();
  }
  if (
    Object.keys(v).some(
      (k) =>
        !['repositoryUrl', 'reference', 'notes', 'deliverables'].includes(k)
    )
  )
    invalid();
  const reference = text(v.reference, 160);
  if (!reference.trim() || !/^[A-Za-z0-9_./-]+$/.test(reference)) invalid();
  return {
    repositoryUrl: repositoryUrl(v.repositoryUrl),
    reference,
    notes: text(v.notes ?? '', 10000),
    deliverables: text(v.deliverables ?? '', 5000)
  };
}
export function assess(config: AssignmentConfig, value: unknown) {
  if (!Array.isArray(value) || value.length !== config.rubric.length) invalid();
  let total = 0,
    maximum = 0;
  const criteria = config.rubric.map((c, i) => {
    const x = object(value[i]),
      p = x.awardedPoints;
    if (
      Object.keys(x).some((k) => !['awardedPoints', 'feedback'].includes(k)) ||
      typeof p !== 'number' ||
      !Number.isFinite(p) ||
      p < 0 ||
      p > c.maximumPoints ||
      Math.abs(p * 100 - Math.round(p * 100)) > 1e-7
    )
      invalid();
    total += Math.round(p * 100);
    maximum += Math.round(c.maximumPoints * 100);
    return { ...c, awardedPoints: p, feedback: text(x.feedback ?? '', 2000) };
  });
  return { criteria, totalPoints: total / 100, maximumPoints: maximum / 100 };
}
