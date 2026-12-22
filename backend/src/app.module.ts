import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { CalculationsModule } from './calculations/calculations.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { validateEnvironment } from './config/environment.js';
import { ConfigurationsModule } from './configurations/configurations.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthController } from './health.controller.js';
import { ItemsModule } from './items/items.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    DatabaseModule,
    AuthModule,
    CatalogModule,
    ItemsModule,
    ConfigurationsModule,
    CalculationsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
