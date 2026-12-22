import { IsByteLength, IsString, Length } from 'class-validator';
import { Trim } from '../common/trim.decorator.js';

export class CredentialsDto {
  @Trim()
  @IsString()
  @Length(3, 30)
  username!: string;

  /** bcrypt ignores everything after 72 bytes, and some characters take more than one byte. */
  @IsString()
  @Length(8, 72)
  @IsByteLength(8, 72)
  password!: string;
}
