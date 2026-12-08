import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import {
  TalentStore,
  StoreRuleError,
  type TalentActor
} from '@devleague/persistence';
import type { AuthPrincipal } from '../auth/auth-principal.js';
import { DatabaseService } from '../database/database.service.js';
import { UsersService } from '../users/users.service.js';
@Injectable()
export class TalentService {
  constructor(
    private readonly database: DatabaseService,
    private readonly users: UsersService
  ) {}
  async run<T>(
    principal: AuthPrincipal,
    operation: (store: TalentStore, actor: TalentActor) => Promise<T>
  ): Promise<T> {
    const me = await this.users.requireEligible(principal);
    if (!me.consents.over18)
      throw new ForbiddenException({ code: 'ALPHA_NOT_ELIGIBLE' });
    try {
      return await operation(new TalentStore(this.database.connection), {
        userId: me.id
      });
    } catch (error: unknown) {
      if (error instanceof StoreRuleError) {
        if (error.code === 'TALENT_ACCESS_DENIED')
          throw new NotFoundException({ code: error.code });
        if (error.code === 'TALENT_CONFLICT')
          throw new ConflictException({ code: error.code });
        if (error.code === 'TALENT_INVALID_TEXT')
          throw new BadRequestException({ code: error.code });
      }
      throw error;
    }
  }
}
