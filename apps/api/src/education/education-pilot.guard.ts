import {
  Injectable,
  NotFoundException,
  type CanActivate
} from '@nestjs/common';

@Injectable()
export class EducationPilotGuard implements CanActivate {
  canActivate(): boolean {
    const authorizedPreview =
      process.env.VERCEL === '1' &&
      process.env.VERCEL_ENV === 'preview' &&
      process.env.DEVLEAGUE_HOSTED_PILOT === 'true';
    if (process.env.NODE_ENV === 'production' && !authorizedPreview) {
      throw new NotFoundException();
    }
    return true;
  }
}
