import { fn, col } from 'sequelize';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import {
  AllowNull,
  AutoIncrement,
  Column,
  DataType,
  HasOne,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { ItemType } from '../../items/item-type.js';
import { Ammunition } from './ammunition.model.js';
import { FuelTank } from './fuel-tank.model.js';
import { ItemCarrier } from './item-carrier.model.js';

/**
 * Anything that can hang under the aircraft. Holds what all types share; what is special to a type
 * lives in that type's own table, whose primary key is also a foreign key to this one.
 *
 * `paranoid` makes deletion a soft delete: the row stays, with `deletedAt` set.
 */
@Table({
  tableName: 'items',
  paranoid: true,
  indexes: [
    {
      name: 'items_active_name_unique',
      unique: true,
      fields: [fn('lower', col('name'))],
      where: { deletedAt: null },
    },
  ],
})
export class Item extends Model<
  InferAttributes<Item>,
  InferCreationAttributes<Item>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  @AllowNull(false)
  @Column(DataType.STRING(100))
  declare name: string;

  @AllowNull(false)
  @Column(DataType.ENUM(...Object.values(ItemType)))
  declare type: ItemType;

  /** Weight of one unit in lb. For a fuel tank: the empty tank. */
  @AllowNull(false)
  @Column(DataType.DOUBLE)
  declare weight: number;

  @Column(DataType.DATE)
  declare deletedAt: CreationOptional<Date | null>;

  @HasOne(() => ItemCarrier)
  declare itemCarrier?: NonAttribute<ItemCarrier>;

  @HasOne(() => FuelTank)
  declare fuelTank?: NonAttribute<FuelTank>;

  @HasOne(() => Ammunition)
  declare ammunition?: NonAttribute<Ammunition>;
}
