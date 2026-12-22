import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { isolate } from '../common/isolate.js';
import { conflictOnDuplicate } from '../common/unique-violation.js';
import {
  Ammunition,
  FuelTank,
  Item,
  ItemAttachment,
  ItemCarrier,
  ItemLabel,
  ItemStation,
  Label,
  Station,
} from '../database/models/index.js';
import { hasCycle } from './attachment-cycle.js';
import { ItemType } from './item-type.js';
import { ItemView } from './item-view.js';
import { CreateItemDto, UpdateItemDto } from './item.dto.js';

@Injectable()
export class ItemsService {
  constructor(@InjectConnection() private readonly sequelize: Sequelize) {}

  /** Every item, or only the given ones. Deleted items are included and marked as such. */
  async find(ids?: number[]): Promise<ItemView[]> {
    const rows = await Item.findAll({
      where: ids && { id: ids },
      paranoid: false,
      include: [ItemCarrier, FuelTank],
      order: ['id'],
    });
    const itemId = rows.map((row) => row.id);
    const [labels, stations, parents, children] = await Promise.all([
      ItemLabel.findAll({ where: { itemId } }),
      ItemStation.findAll({ where: { itemId } }),
      ItemAttachment.findAll({ where: { childItemId: itemId } }),
      ItemAttachment.findAll({ where: { parentItemId: itemId } }),
    ]);
    const labelsOf = Map.groupBy(labels, (row) => row.itemId);
    const stationsOf = Map.groupBy(stations, (row) => row.itemId);
    const parentsOf = Map.groupBy(parents, (row) => row.childItemId);
    const childrenOf = Map.groupBy(children, (row) => row.parentItemId);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      weight: row.weight,
      labelIds: (labelsOf.get(row.id) ?? []).map((r) => r.labelId),
      stationIds: (stationsOf.get(row.id) ?? []).map((r) => r.stationId),
      parentItemIds: (parentsOf.get(row.id) ?? []).map((r) => r.parentItemId),
      childItemIds: (childrenOf.get(row.id) ?? []).map((r) => r.childItemId),
      maxItems: row.itemCarrier?.maxItems ?? null,
      fullWeightOfFuel: row.fuelTank?.fullWeightOfFuel ?? null,
      isDeleted: row.deletedAt !== null,
    }));
  }

  async create({ type, ...dto }: CreateItemDto): Promise<ItemView> {
    const id = await this.save(async (transaction) => {
      const item = await Item.create(
        { name: dto.name, type, weight: dto.weight },
        { transaction },
      );
      await this.saveDetails(item, dto, transaction);
      return item.id;
    });
    return this.view(id);
  }

  async update(id: number, dto: UpdateItemDto): Promise<ItemView> {
    await this.save(async (transaction) => {
      const item = await Item.findByPk(id, { transaction });
      if (!item) {
        throw itemNotFound();
      }
      await item.update(
        { name: dto.name, weight: dto.weight },
        { transaction },
      );
      await this.saveDetails(item, dto, transaction);
    });
    return this.view(id);
  }

  /** Soft delete: configurations that use the item keep it, new ones cannot add it. */
  async remove(id: number): Promise<void> {
    const deleted = await Item.destroy({ where: { id } });
    if (deleted === 0) {
      throw itemNotFound();
    }
  }

  private async view(id: number): Promise<ItemView> {
    const [view] = await this.find([id]);
    return view;
  }

  private save<T>(work: (transaction: Transaction) => Promise<T>): Promise<T> {
    return conflictOnDuplicate('כבר קיים מטען בשם הזה', () =>
      this.sequelize.transaction(work),
    );
  }

  /** Writes the type's own table and every relation of the item. */
  private async saveDetails(
    item: Item,
    dto: UpdateItemDto,
    transaction: Transaction,
  ): Promise<void> {
    await this.saveTypeDetails(item, dto, transaction);
    await this.checkRelations(item, dto, transaction);

    const itemId = item.id;
    await ItemLabel.destroy({ where: { itemId }, transaction });
    await ItemLabel.bulkCreate(
      dto.labelIds.map((labelId) => ({ itemId, labelId })),
      { transaction },
    );
    await ItemStation.destroy({ where: { itemId }, transaction });
    await ItemStation.bulkCreate(
      dto.stationIds.map((stationId) => ({ itemId, stationId })),
      { transaction },
    );
    await this.saveAttachments(itemId, dto, transaction);
  }

  private async saveTypeDetails(
    { id: itemId, type }: Item,
    { maxItems, childItemIds, fullWeightOfFuel }: UpdateItemDto,
    transaction: Transaction,
  ): Promise<void> {
    const isCarrier = type === ItemType.ItemCarrier;
    if (
      isCarrier !== (maxItems !== undefined) ||
      isCarrier !== (childItemIds !== undefined)
    ) {
      throw new BadRequestException(
        isCarrier
          ? 'בנושא מטען צריך לציין כמה מטענים ואילו מטענים הוא יכול לשאת'
          : 'רק נושא מטען יכול לשאת מטענים אחרים',
      );
    }
    const isTank = type === ItemType.FuelTank;
    if (isTank !== (fullWeightOfFuel !== undefined)) {
      throw new BadRequestException(
        isTank
          ? 'בבידון צריך לציין את משקל הדלק המקסימלי'
          : 'רק לבידון יש משקל דלק',
      );
    }

    if (maxItems !== undefined) {
      await ItemCarrier.upsert({ itemId, maxItems }, { transaction });
    } else if (fullWeightOfFuel !== undefined) {
      await FuelTank.upsert({ itemId, fullWeightOfFuel }, { transaction });
    } else {
      await Ammunition.findOrCreate({ where: { itemId }, transaction });
    }
  }

  private async checkRelations(
    item: Item,
    dto: UpdateItemDto,
    transaction: Transaction,
  ): Promise<void> {
    if (dto.stationIds.length === 0 && dto.parentItemIds.length === 0) {
      throw new BadRequestException(
        'צריך לבחור לפחות תחנה אחת או נושא מטען אחד שהמטען מתחבר אליו',
      );
    }
    const childItemIds = dto.childItemIds ?? [];
    // One after the other: a transaction is a single connection, which runs one query at a time.
    const labels = await Label.count({
      where: { id: dto.labelIds },
      transaction,
    });
    const stations = await Station.count({
      where: { id: dto.stationIds },
      transaction,
    });
    const parents = await Item.count({
      where: { id: dto.parentItemIds, type: ItemType.ItemCarrier },
      transaction,
    });
    const children = await Item.count({
      where: { id: childItemIds },
      transaction,
    });
    if (
      labels !== dto.labelIds.length ||
      stations !== dto.stationIds.length ||
      parents !== dto.parentItemIds.length ||
      children !== childItemIds.length
    ) {
      throw new BadRequestException(
        `אחת הבחירות של ${isolate(item.name)} כבר לא קיימת. רעננו את הדף ונסו שוב`,
      );
    }
  }

  private async saveAttachments(
    itemId: number,
    { parentItemIds, childItemIds = [] }: UpdateItemDto,
    transaction: Transaction,
  ): Promise<void> {
    // Attachments to deleted items are left alone. The user cannot see them in the form, and saved
    // configurations that still contain those items rely on them.
    const activeIds = (
      await Item.findAll({ attributes: ['id'], transaction })
    ).map(({ id }) => id);
    await ItemAttachment.destroy({
      where: { childItemId: itemId, parentItemId: activeIds },
      transaction,
    });
    await ItemAttachment.destroy({
      where: { parentItemId: itemId, childItemId: activeIds },
      transaction,
    });
    await ItemAttachment.bulkCreate(
      [
        ...parentItemIds.map((parentItemId) => ({
          parentItemId,
          childItemId: itemId,
        })),
        ...childItemIds.map((childItemId) => ({
          parentItemId: itemId,
          childItemId,
        })),
      ],
      { transaction, ignoreDuplicates: true },
    );
    if (hasCycle(await ItemAttachment.findAll({ transaction }))) {
      throw new BadRequestException(
        'הבחירה יוצרת מעגל: מטען לא יכול להיתלות, גם לא בעקיפין, על עצמו',
      );
    }
  }
}

function itemNotFound(): NotFoundException {
  return new NotFoundException('המטען לא נמצא');
}
