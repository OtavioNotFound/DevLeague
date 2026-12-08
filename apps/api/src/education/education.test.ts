import { EducationStore, StoreRuleError } from '@devleague/persistence';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { DatabaseService } from '../database/database.service.js';
import { formatException } from '../http/api-exception.filter.js';
import type { UsersService } from '../users/users.service.js';
import { EducationController } from './education.controller.js';
import { EducationPilotGuard } from './education-pilot.guard.js';
import { EducationService } from './education.service.js';

const principal = { subject: 'synthetic-subject', emailVerified: true };
const userId = '11111111-1111-4111-8111-111111111111';
const organizationId = '22222222-2222-4222-8222-222222222222';
const classroomId = '33333333-3333-4333-8333-333333333333';
const assignmentId = '44444444-4444-4444-8444-444444444444';
const scope = { organizationId, classroomId, assignmentId };

function fixture(over18 = true) {
  const requireEligible = vi
    .fn()
    .mockResolvedValue({ id: userId, consents: { over18 } });
  const users = { requireEligible } as unknown as UsersService;
  const controller = new EducationController(
    new EducationService({} as DatabaseService, users)
  );
  return { controller, requireEligible };
}

describe('Education HTTP boundary', () => {
  beforeEach(() => {
    // Keep production-denial tests deterministic on both Render and Vercel.
    for (const key of [
      'DEVLEAGUE_HOSTED_PILOT',
      'VERCEL',
      'VERCEL_ENV',
      'RENDER',
      'DEVLEAGUE_RENDER_PILOT',
      'RENDER_GIT_BRANCH',
      'RENDER_SERVICE_TYPE'
    ]) {
      vi.stubEnv(key, '');
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('PI-SEC-001 runs the pilot gate and existing JWT guard on every Education route', () => {
    expect(Reflect.getMetadata(GUARDS_METADATA, EducationController)).toEqual([
      EducationPilotGuard,
      JwtAuthGuard
    ]);
    vi.stubEnv('NODE_ENV', 'production');
    expect(() => new EducationPilotGuard().canActivate()).toThrow(
      NotFoundException
    );
  });

  it('PI-SEC-001 requires the adult account gate before opening Education resources', async () => {
    const { controller, requireEligible } = fixture(false);
    const read = vi.spyOn(EducationStore.prototype, 'readStudentProgress');
    await expect(
      controller.readProgress(principal, scope)
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(requireEligible).toHaveBeenCalledWith(principal);
    expect(read).not.toHaveBeenCalled();
  });

  it('PI-SEC-001 derives submission identity from the existing user resolver', async () => {
    const { controller } = fixture();
    const submit = vi
      .spyOn(EducationStore.prototype, 'submit')
      .mockResolvedValue({
        studentId: userId,
        assignmentVersion: 1,
        body: 'Entrega',
        submittedAt: new Date()
      });
    await expect(
      controller.submit(principal, scope, { version: 1, body: 'Entrega' })
    ).resolves.toMatchObject({ studentId: userId });
    expect(submit).toHaveBeenCalledWith({ userId }, scope, 1, 'Entrega');
  });

  it('PI-SEC-001 maps a cross-tenant authorization failure to the resource-unavailable envelope', async () => {
    const { controller } = fixture();
    const read = vi
      .spyOn(EducationStore.prototype, 'listSubmissions')
      .mockRejectedValue(
        new StoreRuleError('EDUCATION_ACCESS_DENIED', 'private context')
      );
    const error: unknown = await controller
      .readSubmissions(principal, scope)
      .catch((failure: unknown) => failure);
    expect(read).toHaveBeenCalledWith({ userId }, scope);
    expect(formatException(error, 'request-education')).toEqual({
      status: 404,
      envelope: {
        error: {
          code: 'EDUCATION_ACCESS_DENIED',
          requestId: 'request-education',
          retryable: false,
          message: 'A requisição não pôde ser processada.'
        }
      }
    });
  });

  it('PI-SEC-001 routes student reads exclusively through the own-submission and released-feedback projection', async () => {
    const { controller } = fixture();
    const response = {
      assignment: {
        assignmentId,
        version: 1,
        publishedAt: new Date(),
        title: 'Título',
        instructions: 'Texto'
      },
      submission: {
        studentId: userId,
        assignmentVersion: 1,
        submittedAt: new Date(),
        body: 'Entrega'
      },
      feedback: null,
      draft: null
    };
    const read = vi
      .spyOn(EducationStore.prototype, 'readStudentAssignment')
      .mockResolvedValue(response);
    const review = vi.spyOn(EducationStore.prototype, 'listSubmissions');
    await expect(
      controller.readAssignment(principal, scope, '1')
    ).resolves.toEqual(response);
    expect(read).toHaveBeenCalledWith({ userId }, scope, 1);
    expect(review).not.toHaveBeenCalled();
  });

  it.each([
    [
      { version: 1, body: 'Entrega', studentId: userId },
      'EDUCATION_INVALID_BODY'
    ],
    [{ version: 1, body: 'Entrega', organizationId }, 'EDUCATION_INVALID_BODY'],
    [[], 'EDUCATION_INVALID_BODY'],
    [{ version: '1', body: 'Entrega' }, 'EDUCATION_INVALID_VERSION'],
    [{ version: 2_147_483_648, body: 'Entrega' }, 'EDUCATION_INVALID_VERSION'],
    [{ version: 1, body: 'á'.repeat(20_001) }, 'EDUCATION_INVALID_TEXT'],
    [{ version: 1, body: 'texto\0' }, 'EDUCATION_INVALID_TEXT']
  ])(
    'PI-SEC-001 rejects invalid submission payloads before resolving the account (%#)',
    (input, code) => {
      expect.assertions(2);
      const { controller, requireEligible } = fixture();
      try {
        void controller.submit(principal, scope, input);
      } catch (error: unknown) {
        expect(formatException(error, 'request-education')).toMatchObject({
          status: 400,
          envelope: { error: { code } }
        });
      }
      expect(requireEligible).not.toHaveBeenCalled();
    }
  );
});
