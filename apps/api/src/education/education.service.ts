import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EducationStore, StoreRuleError, type EducationActor } from '@devleague/persistence';
import type { AuthPrincipal } from '../auth/auth-principal.js';
import { DatabaseService } from '../database/database.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class EducationService {
  constructor(
    private readonly database: DatabaseService,
    private readonly users: UsersService
  ) {}

  async run<T>(
    principal: AuthPrincipal,
    operation: (store: EducationStore, actor: EducationActor) => Promise<T>
  ): Promise<T> {
    const me = await this.users.requireEligible(principal);
    if (!me.consents.over18) throw new ForbiddenException({ code: 'ALPHA_NOT_ELIGIBLE' });

    try {
      return await operation(new EducationStore(this.database.connection), { userId: me.id });
    } catch (error: unknown) {
      if (error instanceof StoreRuleError) {
        const response = { code: error.code };
        switch (error.code) {
          case 'EDUCATION_ACCESS_DENIED': throw new NotFoundException(response);
          case 'EDUCATION_CONFLICT': throw new ConflictException(response);
          case 'EDUCATION_INVALID_TEXT': throw new BadRequestException(response);
        }
      }
      throw error;
    }
  }
}
