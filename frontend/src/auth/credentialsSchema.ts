import { z } from 'zod';

const MAX_PASSWORD_BYTES = 72;

export const credentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'שם המשתמש צריך להיות באורך 3 תווים לפחות')
    .max(30, 'שם המשתמש ארוך מ-30 תווים'),
  password: z
    .string()
    .min(8, 'הסיסמה צריכה להיות באורך 8 תווים לפחות')
    .refine(
      (password) =>
        new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES,
      'הסיסמה ארוכה מדי',
    ),
});
