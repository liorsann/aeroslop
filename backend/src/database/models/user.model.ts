import { col, fn } from 'sequelize';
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
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

@Table({
  tableName: 'users',
  updatedAt: false,
  indexes: [
    {
      name: 'users_username_unique',
      unique: true,
      fields: [fn('lower', col('username'))],
    },
  ],
})
export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  @AllowNull(false)
  @Column(DataType.STRING(30))
  declare username: string;

  @AllowNull(false)
  @Column(DataType.STRING(100))
  declare passwordHash: string;
}
