import { BadRequestException } from '@nestjs/common';

export function educationBody(value: unknown, ...fields: string[]): Record<string, unknown> {
  if (
    typeof value !== 'object' || value === null || Array.isArray(value) ||
    Object.keys(value).length !== fields.length || !fields.every((field) => Object.hasOwn(value, field))
  ) {
    throw new BadRequestException({ code: 'EDUCATION_INVALID_BODY' });
  }
  return value as Record<string, unknown>;
}

export function educationId(value: unknown, field: string): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new BadRequestException({ code: 'EDUCATION_INVALID_ID', field });
  }
  return value;
}

export function educationVersion(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 2_147_483_647) {
    throw new BadRequestException({ code: 'EDUCATION_INVALID_VERSION', field: 'version' });
  }
  return value;
}

export function educationQueryVersion(value: unknown): number | undefined {
  if (value === undefined) return undefined;
  return educationVersion(typeof value === 'string' && /^[1-9][0-9]{0,9}$/.test(value) ? Number(value) : NaN);
}

export function educationText(value: unknown, field: string, maximum: number): string {
  if (typeof value !== 'string' || value.length > maximum * 2 ||
      !value.trim() || /[\uD800-\uDFFF]/u.test(value) || value.includes('\0') || Array.from(value).length > maximum) {
    throw new BadRequestException({ code: 'EDUCATION_INVALID_TEXT', field });
  }
  return value;
}
