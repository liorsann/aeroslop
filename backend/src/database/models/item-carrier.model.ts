import type { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AllowNull,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Item } from './item.model.js';

/** An item that other items can be attached to, such as a pylon or a bomb rack. */
@Table({ tableName: 'item_carriers', timestamps: false })
export class ItemCarrier extends Model<
  InferAttributes<ItemCarrier>,
  InferCreationAttributes<ItemCarrier>
> {
  @PrimaryKey
  @ForeignKey(() => Item)
  @Column({ type: DataType.INTEGER, onDelete: 'CASCADE' })
  declare itemId: number;

  /** How many items can hang on it at once. */
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare maxItems: number;
}
