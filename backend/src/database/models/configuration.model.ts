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
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Chain } from './chain.model.js';

/** A saved loadout. Its contents are the chains that point back at it. */
@Table({
  tableName: 'configurations',
  indexes: [
    {
      name: 'configurations_user_name_unique',
      unique: true,
      fields: ['userId', 'name'],
    },
  ],
})
export class Configuration extends Model<
  InferAttributes<Configuration>,
  InferCreationAttributes<Configuration>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  @AllowNull(false)
  @Column(DataType.STRING(100))
  declare name: string;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
    references: { model: 'users', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare userId: number;

  @Column(DataType.DATE)
  declare updatedAt: CreationOptional<Date>;

  @HasMany(() => Chain, { onDelete: 'CASCADE' })
  declare chains?: NonAttribute<Chain[]>;
}
