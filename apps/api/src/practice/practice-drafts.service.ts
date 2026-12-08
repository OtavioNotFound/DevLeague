import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import {
  PracticeDraftStore,
  StoreRuleError,
  type LanguageKey
} from '@devleague/persistence';
import type { AuthPrincipal } from '../auth/auth-principal.js';
import { DatabaseService } from '../database/database.service.js';
import { UsersService } from '../users/users.service.js';
type Scope = {
  readonly problemVersionId: string;
  readonly language: LanguageKey;
};
@Injectable()
export class PracticeDraftsService {
  constructor(
    private readonly database: DatabaseService,
    private readonly users: UsersService
  ) {}
  private get store(): PracticeDraftStore {
    return new PracticeDraftStore(this.database.connection);
  }
  async list(
    principal: AuthPrincipal,
    input: { limit: number; cursor?: string }
  ) {
    const me = await this.users.requireEligible(principal);
    return this.store.list(me.id, input);
  }
  async get(principal: AuthPrincipal, scope: Scope) {
    const me = await this.users.requireEligible(principal);
    return this.translate(async () => ({
      draft: await this.store.get({ ...scope, userId: me.id })
    }));
  }
  async save(
    principal: AuthPrincipal,
    scope: Scope,
    input: { source: string; revision: number }
  ) {
    const me = await this.users.requireEligible(principal);
    return this.translate(async () => ({
      draft: await this.store.save({ ...scope, userId: me.id }, input)
    }));
  }
  private async translate<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (error: unknown) {
      if (error instanceof StoreRuleError) {
        if (error.code === 'PROBLEM_NOT_AVAILABLE')
          throw new NotFoundException({ code: error.code });
        if (error.code === 'PRACTICE_DRAFT_CONFLICT')
          throw new ConflictException({ code: error.code });
        if (error.code === 'PRACTICE_DRAFT_INVALID')
          throw new BadRequestException({ code: error.code });
      }
      throw error;
    }
  }
}
