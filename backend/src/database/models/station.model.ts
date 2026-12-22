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

/** A place on the aircraft that items can hang under. */
@Table({ tableName: 'stations', timestamps: false })
export class Station extends Model<
  InferAttributes<Station>,
  InferCreationAttributes<Station>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>;

  /** The name engineers know the station by, as shown on the drawing and in the table. */
  @AllowNull(false)
  @Unique
  @Column(DataType.STRING(20))
  declare name: string;

  /** Order along the aircraft; 1 is the leftmost station. */
  @AllowNull(false)
  @Unique
  @Column(DataType.INTEGER)
  declare position: number;

  /** Lateral distance in ft from the centerline; negative on the left side. */
  @AllowNull(false)
  @Column(DataType.DOUBLE)
  declare distanceFromCenter: number;
}
