import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Station } from './models/index.js';
import { seed } from './seed/seed.js';

/** Creates the tables on first start and fills an empty database with the starting data. */
@Injectable()
export class DatabaseInitializer implements OnModuleInit {
  private readonly logger = new Logger(DatabaseInitializer.name);

  constructor(@InjectConnection() private readonly sequelize: Sequelize) {}

  async onModuleInit(): Promise<void> {
    await this.sequelize.sync();
    if ((await Station.count()) === 0) {
      await this.sequelize.transaction(seed);
      this.logger.log('Empty database: starting data was added');
    }
  }
}
