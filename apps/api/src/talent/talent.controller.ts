import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  CurrentPrincipal,
  type AuthPrincipal
} from '../auth/auth-principal.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import {
  educationBody,
  educationId,
  educationText
} from '../education/education-input.js';
import { EducationPilotGuard } from '../education/education-pilot.guard.js';
import { TalentService } from './talent.service.js';
const assessments = 'companies/:companyId/assessments',
  item = `${assessments}/:assessmentId`;
type Params = Record<string, unknown>;
function scope(p: Params) {
  return {
    companyId: educationId(p.companyId, 'companyId'),
    assessmentId: educationId(p.assessmentId, 'assessmentId')
  };
}
@Controller('talent')
@ApiTags('Talent')
@ApiBearerAuth()
@UseGuards(EducationPilotGuard, JwtAuthGuard)
export class TalentController {
  constructor(private readonly talent: TalentService) {}
  @Get('workspace')
  @Header('Cache-Control', 'no-store')
  workspace(@CurrentPrincipal() p: AuthPrincipal) {
    return this.talent.run(p, (store, actor) => store.workspace(actor));
  }
  @Post('companies')
  company(@CurrentPrincipal() p: AuthPrincipal, @Body() body: unknown) {
    const name = educationText(educationBody(body, 'name').name, 'name', 160);
    return this.talent.run(p, (s, a) => s.createCompany(a, name));
  }
  @Post(assessments)
  create(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param('companyId') company: unknown,
    @Body() body: unknown
  ) {
    const companyId = educationId(company, 'companyId'),
      b = educationBody(body, 'title', 'instructions', 'criteria');
    const input = {
      title: educationText(b.title, 'title', 160),
      instructions: educationText(b.instructions, 'instructions', 10000),
      criteria: educationText(b.criteria, 'criteria', 3000)
    };
    return this.talent.run(p, (s, a) =>
      s.createAssessment(a, companyId, input)
    );
  }
  @Put(`${item}/publication`)
  publish(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param() params: Params,
    @Body() body: unknown
  ) {
    const sc = scope(params);
    educationBody(body ?? {});
    return this.talent.run(p, (s, a) => s.publish(a, sc));
  }
  @Put(`${item}/invitations/:candidateId`)
  @HttpCode(204)
  invite(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param() params: Params,
    @Body() body: unknown
  ) {
    const sc = scope(params),
      candidateId = educationId(params.candidateId, 'candidateId');
    educationBody(body ?? {});
    return this.talent.run(p, (s, a) => s.invite(a, sc, candidateId));
  }
  @Put(`${item}/consent`)
  consent(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param() params: Params,
    @Body() body: unknown
  ) {
    const sc = scope(params),
      b = educationBody(body, 'allowed');
    if (typeof b.allowed !== 'boolean')
      throw new BadRequestException({ code: 'TALENT_INVALID_CONSENT' });
    const allowed = b.allowed;
    return this.talent.run(p, (s, a) => s.setConsent(a, sc, allowed));
  }
  @Get(item)
  @Header('Cache-Control', 'no-store')
  read(@CurrentPrincipal() p: AuthPrincipal, @Param() params: Params) {
    const sc = scope(params);
    return this.talent.run(p, (s, a) => s.readCandidate(a, sc));
  }
  @Post(`${item}/submissions`)
  submit(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param() params: Params,
    @Body() body: unknown
  ) {
    const sc = scope(params),
      text = educationText(educationBody(body, 'body').body, 'body', 20000);
    return this.talent.run(p, (s, a) => s.submit(a, sc, text));
  }
  @Get(`${item}/submissions`)
  @Header('Cache-Control', 'no-store')
  reviews(@CurrentPrincipal() p: AuthPrincipal, @Param() params: Params) {
    const sc = scope(params);
    return this.talent.run(p, (s, a) => s.reviews(a, sc));
  }
  @Put(`${item}/submissions/:candidateId/feedback`)
  feedback(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param() params: Params,
    @Body() body: unknown
  ) {
    const sc = scope(params),
      candidateId = educationId(params.candidateId, 'candidateId'),
      text = educationText(educationBody(body, 'body').body, 'body', 10000);
    return this.talent.run(p, (s, a) =>
      s.saveFeedback(a, sc, candidateId, text)
    );
  }
  @Put(`${item}/submissions/:candidateId/feedback/publication`)
  release(
    @CurrentPrincipal() p: AuthPrincipal,
    @Param() params: Params,
    @Body() body: unknown
  ) {
    const sc = scope(params),
      candidateId = educationId(params.candidateId, 'candidateId');
    educationBody(body ?? {});
    return this.talent.run(p, (s, a) => s.release(a, sc, candidateId));
  }
}
