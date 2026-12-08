import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  draftInput,
  draftPagination,
  draftScope
} from './practice-drafts.controller.js';
const version = '20000000-0000-4000-8000-000000000001';
describe('authenticated Standard draft validation', () => {
  it('preserves intentionally empty source and revision zero', () => {
    expect(draftInput({ source: '', revision: 0 })).toEqual({
      source: '',
      revision: 0
    });
    expect(draftScope(version, 'javascript')).toEqual({
      problemVersionId: version,
      language: 'javascript'
    });
  });
  it.each([
    { source: 'x', revision: -1 },
    { source: 'x', revision: 1.5 },
    { source: 'x', revision: 2147483647 },
    { source: 'x', revision: '1' },
    { source: null, revision: 0 },
    { source: '\0', revision: 0 },
    { source: 'é'.repeat(32769), revision: 0 },
    { source: 'x', revision: 0, userId: 'forged' }
  ])('rejects invalid or owner-injected payload %j', (body) => {
    expect(() => draftInput(body)).toThrow(BadRequestException);
  });
  it('bounds exact byte size, language and pagination', () => {
    expect(
      draftInput({ source: 'é'.repeat(32768), revision: 3 }).source.length
    ).toBe(32768);
    expect(() => draftScope('not-uuid', 'javascript')).toThrow(
      BadRequestException
    );
    expect(() => draftScope(version, 'ruby')).toThrow(BadRequestException);
    expect(
      draftPagination({ cursor: `${version}.python`, limit: '100' })
    ).toEqual({ cursor: `${version}.python`, limit: 100 });
    for (const query of [
      { limit: '101' },
      { cursor: 'bad' },
      { cursor: `${version}.ruby` },
      { cursor: `${version}.javascript.extra` }
    ])
      expect(() => draftPagination(query)).toThrow(BadRequestException);
  });
});
