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

/** A detachable external fuel tank. */
@Table({ tableName: 'fuel_tanks', timestamps: false })
export class FuelTank extends Model<
  InferAttributes<FuelTank>,
  InferCreationAttributes<FuelTank>
> {
  @PrimaryKey
  @ForeignKey(() => Item)
  @Column({ type: DataType.INTEGER, onDelete: 'CASCADE' })
  declare itemId: number;

  /** Weight in lb of the fuel in a completely full tank. */
  @AllowNull(false)
  @Column(DataType.DOUBLE)
  declare fullWeightOfFuel: number;
}
