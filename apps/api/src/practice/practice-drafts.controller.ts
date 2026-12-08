import {
  BadRequestException,
  Controller,
  Get,
  Header,
  Param,
  Put,
  Body,
  Query,
  UseGuards
} from '@nestjs/common';
import type { LanguageKey } from '@devleague/persistence';
import {
  CurrentPrincipal,
  type AuthPrincipal
} from '../auth/auth-principal.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PracticeDraftsService } from './practice-drafts.service.js';
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const languages = new Set([
  'python',
  'java',
  'javascript',
  'typescript',
  'lua',
  'cpp'
]);
export function draftScope(
  version: string,
  language: string
): { problemVersionId: string; language: LanguageKey } {
  if (!uuid.test(version) || !languages.has(language))
    throw new BadRequestException({ code: 'PRACTICE_DRAFT_INVALID' });
  return { problemVersionId: version, language: language as LanguageKey };
}
export function draftInput(body: Record<string, unknown>): {
  source: string;
  revision: number;
} {
  if (
    !body ||
    Object.keys(body).some((key) => !['source', 'revision'].includes(key)) ||
    typeof body.source !== 'string' ||
    body.source.includes('\0') ||
    Buffer.byteLength(body.source, 'utf8') > 65536 ||
    typeof body.revision !== 'number' ||
    !Number.isInteger(body.revision) ||
    body.revision < 0 ||
    body.revision >= 2147483647
  ) {
    throw new BadRequestException({ code: 'PRACTICE_DRAFT_INVALID' });
  }
  return { source: body.source, revision: body.revision };
}
export function draftPagination(query: { limit?: string; cursor?: string }): {
  limit: number;
  cursor?: string;
} {
  const limit = query.limit === undefined ? 50 : Number(query.limit);
  const [version, language, extra] = query.cursor?.split('.') ?? [];
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    (query.cursor !== undefined &&
      (!version ||
        !language ||
        extra !== undefined ||
        !uuid.test(version) ||
        !languages.has(language)))
  ) {
    throw new BadRequestException({ code: 'INVALID_PAGINATION' });
  }
  return {
    limit,
    ...(query.cursor !== undefined ? { cursor: query.cursor } : {})
  };
}
@Controller('me/practice/drafts')
@UseGuards(JwtAuthGuard)
export class PracticeDraftsController {
  constructor(private readonly drafts: PracticeDraftsService) {}
  @Get()
  @Header('Cache-Control', 'private, no-store')
  list(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Query() query: { limit?: string; cursor?: string }
  ) {
    return this.drafts.list(principal, draftPagination(query));
  }
  @Get(':version/:language')
  @Header('Cache-Control', 'private, no-store')
  get(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param('version') version: string,
    @Param('language') language: string
  ) {
    return this.drafts.get(principal, draftScope(version, language));
  }
  @Put(':version/:language')
  @Header('Cache-Control', 'private, no-store')
  save(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param('version') version: string,
    @Param('language') language: string,
    @Body() body: Record<string, unknown>
  ) {
    return this.drafts.save(
      principal,
      draftScope(version, language),
      draftInput(body)
    );
  }
}
