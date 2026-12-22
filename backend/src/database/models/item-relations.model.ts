import type { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  Column,
  DataType,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';

/** Which labels an item has. */
@Table({ tableName: 'item_labels', timestamps: false })
export class ItemLabel extends Model<
  InferAttributes<ItemLabel>,
  InferCreationAttributes<ItemLabel>
> {
  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    references: { model: 'items', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare itemId: number;

  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    references: { model: 'labels', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare labelId: number;
}

/** Which stations an item can hang on directly. */
@Table({ tableName: 'item_stations', timestamps: false })
export class ItemStation extends Model<
  InferAttributes<ItemStation>,
  InferCreationAttributes<ItemStation>
> {
  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    references: { model: 'items', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare itemId: number;

  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    references: { model: 'stations', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare stationId: number;
}

/** Which items can hang on which carriers. */
@Table({ tableName: 'item_attachments', timestamps: false })
export class ItemAttachment extends Model<
  InferAttributes<ItemAttachment>,
  InferCreationAttributes<ItemAttachment>
> {
  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    references: { model: 'items', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare parentItemId: number;

  @PrimaryKey
  @Column({
    type: DataType.INTEGER,
    references: { model: 'items', key: 'id' },
    onDelete: 'CASCADE',
  })
  declare childItemId: number;
}
