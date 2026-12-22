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
  Unique,
} from 'sequelize-typescript';

/** A tag used to filter items. The set is fixed: there is no way to change it from the site. */
@Table({ tableName: 'labels', timestamps: false })
export class Label extends Model<
  InferAttributes<Label>,
  InferCreationAttributes<Label>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING(50))
  declare name: string;
}
