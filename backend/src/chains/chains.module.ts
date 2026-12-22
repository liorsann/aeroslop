import { Module } from '@nestjs/common';
import { ItemsModule } from '../items/items.module.js';
import { ChainsService } from './chains.service.js';

@Module({
  imports: [ItemsModule],
  providers: [ChainsService],
  exports: [ChainsService],
})
export class ChainsModule {}
