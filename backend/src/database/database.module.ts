import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { Environment } from '../config/environment.js';
import { DatabaseInitializer } from './database-initializer.js';
import { models } from './models/index.js';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        dialect: 'postgres' as const,
        uri: config.get('DATABASE_URL', { infer: true }),
        models,
        logging: false,
      }),
    }),
  ],
  providers: [DatabaseInitializer],
})
export class DatabaseModule {}
