import { Transaction } from 'sequelize';
import { ItemType } from '../../items/item-type.js';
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
} from '../models/index.js';
import { items, labels, stations } from './seed-data.js';

export async function seed(transaction: Transaction): Promise<void> {
  const labelIds = idsByName(
    await Label.bulkCreate(
      labels.map((name) => ({ name })),
      { transaction },
    ),
  );
  const stationIds = idsByName(
    await Station.bulkCreate(
      stations.map((station, index) => ({ ...station, position: index + 1 })),
      { transaction },
    ),
  );
  const itemIds = idsByName(
    await Item.bulkCreate(
      items.map(({ name, type, weight }) => ({ name, type, weight })),
      { transaction },
    ),
  );

  for (const item of items) {
    const itemId = idOf(itemIds, item.name);
    await ItemLabel.bulkCreate(
      item.labels.map((label) => ({ itemId, labelId: idOf(labelIds, label) })),
      { transaction },
    );
    await ItemStation.bulkCreate(
      (item.stations ?? []).map((station) => ({
        itemId,
        stationId: idOf(stationIds, station),
      })),
      { transaction },
    );
    switch (item.type) {
      case ItemType.ItemCarrier:
        await ItemCarrier.create(
          { itemId, maxItems: item.maxItems },
          { transaction },
        );
        await ItemAttachment.bulkCreate(
          item.carries.map((child) => ({
            parentItemId: itemId,
            childItemId: idOf(itemIds, child),
          })),
          { transaction },
        );
        break;
      case ItemType.FuelTank:
        await FuelTank.create(
          { itemId, fullWeightOfFuel: item.fullWeightOfFuel },
          { transaction },
        );
        break;
      case ItemType.Ammunition:
        await Ammunition.create({ itemId }, { transaction });
        break;
    }
  }
}

function idsByName(rows: { id: number; name: string }[]): Map<string, number> {
  return new Map(rows.map(({ id, name }) => [name, id]));
}

function idOf(ids: Map<string, number>, name: string): number {
  const id = ids.get(name);
  if (id === undefined) {
    throw new Error(`Seed data refers to "${name}", which does not exist`);
  }
  return id;
}
