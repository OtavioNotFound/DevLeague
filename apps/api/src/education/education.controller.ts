import type { EducationAssignmentText } from '@devleague/persistence';
import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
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
  educationQueryVersion,
  educationText,
  educationVersion
} from './education-input.js';
import { EducationPilotGuard } from './education-pilot.guard.js';
import { EducationService } from './education.service.js';

const classrooms = 'organizations/:organizationId/classrooms';
const classroom = `${classrooms}/:classroomId`;
const assignments = `${classroom}/assignments`;
const assignment = `${assignments}/:assignmentId`;
const feedback = `${assignment}/submissions/:studentId/feedback`;

type RouteParams = Record<string, unknown>;

@Controller('education')
@ApiTags('Education')
@ApiBearerAuth()
@UseGuards(EducationPilotGuard, JwtAuthGuard)
export class EducationController {
  constructor(private readonly education: EducationService) {}

  @Get('workspace')
  @Header('Cache-Control', 'no-store')
  workspace(@CurrentPrincipal() principal: AuthPrincipal) {
    return this.education.run(principal, (store, actor) =>
      store.readWorkspace(actor)
    );
  }

  @Post(classrooms)
  createClassroom(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param('organizationId') organization: string,
    @Body() body: unknown
  ) {
    const organizationId = educationId(organization, 'organizationId');
    const name = educationText(educationBody(body, 'name').name, 'name', 160);
    return this.education.run(principal, (store, actor) =>
      store.createClassroom(actor, organizationId, name)
    );
  }

  @Get(classroom)
  @Header('Cache-Control', 'no-store')
  readClassroom(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams
  ) {
    const scope = classroomScope(params);
    return this.education.run(principal, (store, actor) =>
      store.readOwnedClassroom(actor, scope)
    );
  }

  @Put(`${classroom}/enrollments/:studentId`)
  @HttpCode(204)
  enroll(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = classroomScope(params);
    const studentId = educationId(params.studentId, 'studentId');
    educationBody(body === undefined ? {} : body);
    return this.education.run(principal, (store, actor) =>
      store.enrollStudent(actor, scope, studentId)
    );
  }

  @Post(assignments)
  createAssignment(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = classroomScope(params);
    const content = assignmentText(
      educationBody(
        body,
        'title',
        'instructions',
        ...(hasField(body, 'configuration') ? ['configuration'] : [])
      )
    );
    return this.education.run(principal, (store, actor) =>
      store.createAssignment(actor, scope, content)
    );
  }

  @Put(`${assignment}/draft`)
  saveDraft(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = assignmentScope(params);
    const input = educationBody(
      body,
      'version',
      'title',
      'instructions',
      ...(hasField(body, 'configuration') ? ['configuration'] : [])
    );
    const version = educationVersion(input.version);
    const content = assignmentText(input);
    return this.education.run(principal, (store, actor) =>
      store.saveDraft(actor, scope, version, content)
    );
  }

  @Put(`${assignment}/publication`)
  publishAssignment(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = assignmentScope(params);
    const version = educationVersion(educationBody(body, 'version').version);
    return this.education.run(principal, (store, actor) =>
      store.publishAssignment(actor, scope, version)
    );
  }

  @Get(`${classroom}/progress`)
  @Header('Cache-Control', 'no-store')
  readProgress(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams
  ) {
    const scope = classroomScope(params);
    return this.education.run(principal, (store, actor) =>
      store.readStudentProgress(actor, scope)
    );
  }

  @Get(assignment)
  @Header('Cache-Control', 'no-store')
  readAssignment(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Query('version') versionQuery: unknown
  ) {
    const scope = assignmentScope(params);
    const version = educationQueryVersion(versionQuery);
    return this.education.run(principal, (store, actor) =>
      store.readStudentAssignment(actor, scope, version)
    );
  }

  @Post(`${assignment}/submissions`)
  submit(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = assignmentScope(params);
    const input = educationBody(body, 'version', 'body');
    const version = educationVersion(input.version);
    const text = educationText(input.body, 'body', 20_000);
    return this.education.run(principal, (store, actor) =>
      store.submit(actor, scope, version, text)
    );
  }

  @Put(`${assignment}/student-draft`)
  saveStudentDraft(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = assignmentScope(params),
      input = educationBody(body, 'version', 'body', 'milestones');
    const version = educationVersion(input.version);
    return this.education.run(principal, (store, actor) =>
      store.saveStudentDraft(
        actor,
        scope,
        version,
        input.body as string,
        input.milestones
      )
    );
  }

  @Get(`${assignment}/submissions`)
  @Header('Cache-Control', 'no-store')
  readSubmissions(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams
  ) {
    const scope = assignmentScope(params);
    return this.education.run(principal, (store, actor) =>
      store.listSubmissions(actor, scope)
    );
  }

  @Put(feedback)
  saveFeedback(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = assignmentScope(params);
    const studentId = educationId(params.studentId, 'studentId');
    const input = educationBody(
      body,
      'body',
      ...(hasField(body, 'scores') ? ['scores'] : [])
    );
    const text = educationText(input.body, 'body', 10_000);
    return this.education.run(principal, (store, actor) =>
      store.saveFeedback(actor, scope, studentId, text, input.scores)
    );
  }

  @Put(`${feedback}/publication`)
  publishFeedback(
    @CurrentPrincipal() principal: AuthPrincipal,
    @Param() params: RouteParams,
    @Body() body: unknown
  ) {
    const scope = assignmentScope(params);
    const studentId = educationId(params.studentId, 'studentId');
    educationBody(body === undefined ? {} : body);
    return this.education.run(principal, (store, actor) =>
      store.releaseFeedback(actor, scope, studentId)
    );
  }
}

function classroomScope(params: RouteParams) {
  return {
    organizationId: educationId(params.organizationId, 'organizationId'),
    classroomId: educationId(params.classroomId, 'classroomId')
  };
}

function assignmentScope(params: RouteParams) {
  return {
    ...classroomScope(params),
    assignmentId: educationId(params.assignmentId, 'assignmentId')
  };
}

function assignmentText(input: Record<string, unknown>) {
  return {
    title: educationText(input.title, 'title', 160),
    instructions: educationText(input.instructions, 'instructions', 10_000),
    ...(input.configuration !== undefined
      ? {
          configuration:
            input.configuration as EducationAssignmentText['configuration']
        }
      : {})
  };
}

function hasField(body: unknown, key: string) {
  return !!body && typeof body === 'object' && Object.hasOwn(body, key);
}
