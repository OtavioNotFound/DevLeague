import {
  Injectable,
  NotFoundException,
  type CanActivate
} from '@nestjs/common';
import { isAuthorizedHostedPilot } from '../hosting/pilot-environment.js';

@Injectable()
export class EducationPilotGuard implements CanActivate {
  canActivate(): boolean {
    const authorizedPreview = isAuthorizedHostedPilot();
    if (process.env.NODE_ENV === 'production' && !authorizedPreview) {
      throw new NotFoundException();
    }
    return true;
  }
}
