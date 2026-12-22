import { Module } from '@nestjs/common';
import { ChainsModule } from '../chains/chains.module.js';
import { CalcServerClient } from './calc-server.client.js';
import { CalculationsController } from './calculations.controller.js';
import { CalculationsService } from './calculations.service.js';

@Module({
  imports: [ChainsModule],
  controllers: [CalculationsController],
  providers: [CalculationsService, CalcServerClient],
})
export class CalculationsModule {}
