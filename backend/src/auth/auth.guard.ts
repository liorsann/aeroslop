import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService, type SessionUser } from './auth.service.js';
import { sessionToken } from './session.js';

type AuthenticatedRequest = Request & { user: SessionUser };

/** Lets a request through only if it comes from a logged-in user. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.auth.userFromToken(sessionToken(request));
    if (!user) {
      throw new UnauthorizedException('צריך להתחבר כדי לבצע את הפעולה הזאת');
    }
    request.user = user;
    return true;
  }
}

/** The logged-in user. Only available on routes protected by {@link AuthGuard}. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
