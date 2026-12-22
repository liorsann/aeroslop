import { IsString, Length } from 'class-validator';
import { ChainsDto } from '../chains/chain.dto.js';
import { Trim } from '../common/trim.decorator.js';

export class SaveConfigurationDto extends ChainsDto {
  @Trim()
  @IsString()
  @Length(1, 100)
  name!: string;
}
