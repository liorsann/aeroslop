import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import {
  AllowNull,
  AutoIncrement,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Chain } from './chain.model.js';

/** One link in a chain. Index 0 hangs on the station, index 1 hangs on index 0, and so on. */
@Table({
  tableName: 'nodes',
  timestamps: false,
  indexes: [
    {
      name: 'nodes_chain_index_unique',
      unique: true,
      fields: ['chainId', 'index'],
    },
  ],
})
export class Node extends Model<
  InferAttributes<Node>,
  InferCreationAttributes<Node>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  @AllowNull(false)
  @ForeignKey(() => Chain)
  @Column({ type: DataType.INTEGER, onDelete: 'CASCADE' })
  declare chainId: number;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare index: number;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
    references: { model: 'items', key: 'id' },
    onDelete: 'RESTRICT',
  })
  declare itemId: number;

  @AllowNull(false)
  @Default(1)
  @Column(DataType.INTEGER)
  declare numOfItems: CreationOptional<number>;

  /** Fuel in the tank, in lb. Null for anything that is not a fuel tank. */
  @Column(DataType.DOUBLE)
  declare fuelWeight: number | null;
}
