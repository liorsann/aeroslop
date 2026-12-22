import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { Environment } from '../config/environment.js';
import { AuthService, type SessionUser } from './auth.service.js';
import { CredentialsDto } from './credentials.dto.js';
import { SESSION_COOKIE, SESSION_HOURS, sessionToken } from './session.js';

/** Slows down password guessing. */
const LIMITED = { default: { limit: 20, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  private readonly cookieOptions: CookieOptions;

  constructor(
    private readonly auth: AuthService,
    config: ConfigService<Environment, true>,
  ) {
    this.cookieOptions = {
      httpOnly: true,
      sameSite: 'strict',
      secure: config.get('COOKIE_SECURE', { infer: true }),
    };
  }

  /** Who is logged in, if anyone. */
  @Get('session')
  async session(
    @Req() request: Request,
  ): Promise<{ user: SessionUser | null }> {
    return { user: await this.auth.userFromToken(sessionToken(request)) };
  }

  @Post('register')
  @UseGuards(ThrottlerGuard)
  @Throttle(LIMITED)
  async register(
    @Body() credentials: CredentialsDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: SessionUser }> {
    return this.startSession(await this.auth.register(credentials), response);
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  @Throttle(LIMITED)
  async login(
    @Body() credentials: CredentialsDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: SessionUser }> {
    return this.startSession(await this.auth.login(credentials), response);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(SESSION_COOKIE, this.cookieOptions);
  }

  private async startSession(
    user: SessionUser,
    response: Response,
  ): Promise<{ user: SessionUser }> {
    response.cookie(SESSION_COOKIE, await this.auth.createToken(user), {
      ...this.cookieOptions,
      maxAge: SESSION_HOURS * 60 * 60 * 1000,
    });
    return { user };
  }
}
