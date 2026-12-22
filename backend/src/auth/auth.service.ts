import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { col, fn, where } from 'sequelize';
import { conflictOnDuplicate } from '../common/unique-violation.js';
import { User } from '../database/models/index.js';
import { CredentialsDto } from './credentials.dto.js';

export interface SessionUser {
  id: number;
  username: string;
}

const HASH_ROUNDS = 10;
/** Compared against when the user does not exist, so that both cases take the same time. */
const UNKNOWN_USER_HASH = bcrypt.hashSync('no such user', HASH_ROUNDS);

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async register({ username, password }: CredentialsDto): Promise<SessionUser> {
    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
    const user = await conflictOnDuplicate('שם המשתמש כבר תפוס', () =>
      User.create({ username, passwordHash }),
    );
    return toSessionUser(user);
  }

  async login({ username, password }: CredentialsDto): Promise<SessionUser> {
    const user = await User.findOne({
      where: where(fn('lower', col('username')), fn('lower', username)),
    });
    const matches = await bcrypt.compare(
      password,
      user?.passwordHash ?? UNKNOWN_USER_HASH,
    );
    if (!user || !matches) {
      throw new UnauthorizedException('שם המשתמש או הסיסמה שגויים');
    }
    return toSessionUser(user);
  }

  createToken(user: SessionUser): Promise<string> {
    return this.jwt.signAsync({ sub: String(user.id) });
  }

  /** The user a token belongs to, or null if the token is missing, forged, expired or orphaned. */
  async userFromToken(token: string | undefined): Promise<SessionUser | null> {
    if (!token) {
      return null;
    }
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token);
      const user = await User.findByPk(Number(sub));
      return user && toSessionUser(user);
    } catch (error) {
      if (isTokenError(error)) {
        return null;
      }
      throw error;
    }
  }
}

function toSessionUser({ id, username }: User): SessionUser {
  return { id, username };
}

function isTokenError(error: unknown): boolean {
  return (
    error instanceof Error &&
    ['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(
      error.name,
    )
  );
}
