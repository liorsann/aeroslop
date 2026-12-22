import type { Request } from 'express';

export const SESSION_COOKIE = 'aerobalance_session';
export const SESSION_HOURS = 12;

export function sessionToken(request: Request): string | undefined {
  const cookies = request.cookies as Record<string, string | undefined>;
  return cookies[SESSION_COOKIE];
}
