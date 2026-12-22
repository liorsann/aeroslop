import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ArrangementDto, SummaryDto } from './calculations.dto.js';
import {
  type ArrangementView,
  CalculationsService,
  type SummaryView,
} from './calculations.service.js';

/** Open to everyone: only saving and loading configurations requires a user. */
@Controller('calculations')
export class CalculationsController {
  constructor(private readonly calculations: CalculationsService) {}

  @Post('summary')
  @HttpCode(200)
  summary(@Body() dto: SummaryDto): Promise<SummaryView> {
    return this.calculations.summary(dto.chains, dto.fuelConsumed);
  }

  @Post('arrangement')
  @HttpCode(200)
  arrange(@Body() dto: ArrangementDto): Promise<ArrangementView> {
    return this.calculations.arrange(dto.chains);
  }
}
