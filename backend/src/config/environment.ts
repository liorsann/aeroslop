import { plainToInstance, Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

/** Settings read from environment variables. The server refuses to start if any is invalid. */
export class Environment {
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsString()
  @MinLength(1)
  DATABASE_URL!: string;

  @IsUrl({ require_tld: false })
  CALC_SERVER_URL = 'http://localhost:8080';

  /** Signs the login cookie: anyone who knows it can log in as any user. */
  @IsString()
  @MinLength(32)
  JWT_SECRET!: string;

  /** Send the login cookie over HTTPS only. Must be true wherever the site is served over HTTPS. */
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  COOKIE_SECURE = false;
}

export function validateEnvironment(
  variables: Record<string, unknown>,
): Environment {
  const environment = plainToInstance(Environment, variables, {
    exposeDefaultValues: true,
  });
  const errors = validateSync(environment);
  if (errors.length > 0) {
    const reasons = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}),
    );
    throw new Error(`Invalid environment: ${reasons.join('; ')}`);
  }
  return environment;
}
