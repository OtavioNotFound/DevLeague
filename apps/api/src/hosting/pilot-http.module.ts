import { Module } from '@nestjs/common';
import { AuthTokenVerifier } from '../auth/auth-token-verifier.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { DatabaseService } from '../database/database.service.js';
import { EducationController } from '../education/education.controller.js';
import { EducationPilotGuard } from '../education/education-pilot.guard.js';
import { EducationService } from '../education/education.service.js';
import { HealthController } from '../health/health.controller.js';
import { TalentController } from '../talent/talent.controller.js';
import { TalentService } from '../talent/talent.service.js';
import { AlphaPolicyService } from '../users/alpha-policy.service.js';
import { UsersController } from '../users/users.controller.js';
import { UsersService } from '../users/users.service.js';

// Request/response pilot only. Existing local AppModule retains Arena/Socket.IO.
// No worker, timer, matchmaking, judge or Redis connection is started here.
@Module({
  controllers: [
    HealthController,
    UsersController,
    EducationController,
    TalentController
  ],
  providers: [
    DatabaseService,
    AuthTokenVerifier,
    JwtAuthGuard,
    AlphaPolicyService,
    UsersService,
    EducationPilotGuard,
    EducationService,
    TalentService
  ]
})
export class PilotHttpModule {}
