import type { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Item } from './item.model.js';

/** Weapons and pods. They have no attributes of their own beyond those every item has. */
@Table({ tableName: 'ammunitions', timestamps: false })
export class Ammunition extends Model<
  InferAttributes<Ammunition>,
  InferCreationAttributes<Ammunition>
> {
  @PrimaryKey
  @ForeignKey(() => Item)
  @Column({ type: DataType.INTEGER, onDelete: 'CASCADE' })
  declare itemId: number;
}
