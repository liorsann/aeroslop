import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

/** What to tell the user about a request that failed. */
export function errorMessage(
  error: FetchBaseQueryError | SerializedError,
): string {
  if (!('status' in error)) {
    return 'משהו השתבש. נסו שוב';
  }
  if (typeof error.status !== 'number') {
    return 'אין חיבור לשרת. בדקו את הרשת ונסו שוב';
  }
  if (error.status === 429) {
    return 'יותר מדי ניסיונות. חכו דקה ונסו שוב';
  }
  // The server writes its own explanations as one sentence. Lists are technical validation errors.
  const { message } = (error.data ?? {}) as { message?: unknown };
  const isExplanation = error.status < 500 || error.status === 503;
  return isExplanation && typeof message === 'string'
    ? message
    : 'משהו השתבש. נסו שוב';
}
