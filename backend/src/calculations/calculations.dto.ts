import { IsNumber, Min } from 'class-validator';
import { ChainsDto } from '../chains/chain.dto.js';

export class SummaryDto extends ChainsDto {
  /** Fuel burned between take-off and landing, in lb. */
  @IsNumber()
  @Min(0)
  fuelConsumed = 0;
}

export class ArrangementDto extends ChainsDto {}
