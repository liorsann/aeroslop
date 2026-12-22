import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ChainDto } from '../chains/chain.dto.js';
import { ChainsService } from '../chains/chains.service.js';
import { isolate } from '../common/isolate.js';
import { conflictOnDuplicate } from '../common/unique-violation.js';
import { Chain, Configuration, Node } from '../database/models/index.js';
import type {
  ConfigurationSummary,
  ConfigurationView,
} from './configuration-view.js';
import { SaveConfigurationDto } from './save-configuration.dto.js';

/** Every method works only on the configurations of the given user. */
@Injectable()
export class ConfigurationsService {
  constructor(
    @InjectConnection() private readonly sequelize: Sequelize,
    private readonly chains: ChainsService,
  ) {}

  findAll(userId: number): Promise<ConfigurationSummary[]> {
    return Configuration.findAll({
      attributes: ['id', 'name', 'updatedAt'],
      where: { userId },
      order: [['updatedAt', 'DESC']],
    });
  }

  async findOne(userId: number, id: number): Promise<ConfigurationView> {
    const configuration = await Configuration.findOne({
      where: { id, userId },
      include: [{ model: Chain, include: [Node] }],
      order: [
        ['chains', 'stationId', 'ASC'],
        ['chains', 'nodes', 'index', 'ASC'],
      ],
    });
    if (!configuration) {
      throw configurationNotFound();
    }
    return {
      id: configuration.id,
      name: configuration.name,
      updatedAt: configuration.updatedAt,
      chains: configuration.chains!.map(({ stationId, nodes }) => ({
        stationId,
        nodes: nodes!.map(({ index, itemId, numOfItems, fuelWeight }) => ({
          index,
          itemId,
          numOfItems,
          fuelWeight,
        })),
      })),
    };
  }

  async create(
    userId: number,
    { name, chains: input }: SaveConfigurationDto,
  ): Promise<ConfigurationView> {
    const chains = await this.checkedChains(input, new Set());
    const id = await this.save(async (transaction) => {
      const configuration = await Configuration.create(
        { name, userId },
        { transaction },
      );
      await this.insertChains(configuration.id, chains, transaction);
      return configuration.id;
    });
    return this.findOne(userId, id);
  }

  async update(
    userId: number,
    id: number,
    { name, chains: input }: SaveConfigurationDto,
  ): Promise<ConfigurationView> {
    const current = await this.findOne(userId, id);
    const currentItemIds = new Set(
      current.chains.flatMap(({ nodes }) => nodes.map((node) => node.itemId)),
    );
    const chains = await this.checkedChains(input, currentItemIds);
    await this.save(async (transaction) => {
      const [updated] = await Configuration.update(
        { name, updatedAt: new Date() },
        { where: { id, userId }, transaction },
      );
      if (updated === 0) {
        throw configurationNotFound();
      }
      await Chain.destroy({ where: { configurationId: id }, transaction });
      await this.insertChains(id, chains, transaction);
    });
    return this.findOne(userId, id);
  }

  async remove(userId: number, id: number): Promise<void> {
    const deleted = await Configuration.destroy({ where: { id, userId } });
    if (deleted === 0) {
      throw configurationNotFound();
    }
  }

  /**
   * Refuses to save anything that could not hang on the real aircraft.
   *
   * @param keptItemIds items that may be used even though they were deleted, because the saved
   *   configuration already had them
   */
  private async checkedChains(
    input: ChainDto[],
    keptItemIds: Set<number>,
  ): Promise<ChainDto[]> {
    const { chains, items, problems } = await this.chains.resolve(input);
    const deleted = [...items.values()].filter(
      (item) => item.isDeleted && !keptItemIds.has(item.id),
    );
    if (deleted.length > 0) {
      const names = deleted.map((item) => isolate(item.name)).join(', ');
      throw new BadRequestException(
        `אי אפשר לשמור תצורה חדשה עם מטענים שנמחקו מהמאגר: ${names}`,
      );
    }
    if (problems.length > 0) {
      const reasons = [...new Set(problems.map(({ message }) => message))];
      throw new BadRequestException(`התצורה לא תקינה: ${reasons.join('; ')}`);
    }
    return chains;
  }

  private async insertChains(
    configurationId: number,
    chains: ChainDto[],
    transaction: Transaction,
  ): Promise<void> {
    const rows = await Chain.bulkCreate(
      chains.map(({ stationId }) => ({ configurationId, stationId })),
      { transaction },
    );
    await Node.bulkCreate(
      chains.flatMap(({ nodes }, i) =>
        nodes.map(({ index, itemId, numOfItems, fuelWeight }) => ({
          chainId: rows[i].id,
          index,
          itemId,
          numOfItems,
          fuelWeight,
        })),
      ),
      { transaction },
    );
  }

  private save<T>(work: (transaction: Transaction) => Promise<T>): Promise<T> {
    return conflictOnDuplicate('כבר יש לך תצורה בשם הזה', () =>
      this.sequelize.transaction(work),
    );
  }
}

function configurationNotFound(): NotFoundException {
  return new NotFoundException('התצורה לא נמצאה');
}
