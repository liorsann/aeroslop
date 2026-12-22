import { ConflictException } from '@nestjs/common';
import { UniqueConstraintError } from 'sequelize';

/** Turns a duplicate-value error from the database into a 409 the user can understand. */
export async function conflictOnDuplicate<T>(
  message: string,
  work: () => Promise<T>,
): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      throw new ConflictException(message);
    }
    throw error;
  }
}
