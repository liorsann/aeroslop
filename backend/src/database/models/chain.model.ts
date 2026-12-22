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
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Configuration } from './configuration.model.js';
import { Node } from './node.model.js';

/** Everything that hangs under one station in one configuration. */
@Table({
  tableName: 'chains',
  timestamps: false,
  indexes: [
    {
      name: 'chains_configuration_station_unique',
      unique: true,
      fields: ['configurationId', 'stationId'],
    },
  ],
})
export class Chain extends Model<
  InferAttributes<Chain>,
  InferCreationAttributes<Chain>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  @AllowNull(false)
  @ForeignKey(() => Configuration)
  @Column({ type: DataType.INTEGER, onDelete: 'CASCADE' })
  declare configurationId: number;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
    references: { model: 'stations', key: 'id' },
    onDelete: 'RESTRICT',
  })
  declare stationId: number;

  @HasMany(() => Node, { onDelete: 'CASCADE' })
  declare nodes?: NonAttribute<Node[]>;
}
