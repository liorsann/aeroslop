import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { Trim } from '../common/trim.decorator.js';
import { ItemType } from './item-type.js';

const MAX_WEIGHT = 100_000;

/** Everything about an item that can be edited, which is everything except its type. */
export class UpdateItemDto {
  @Trim()
  @IsString()
  @Length(1, 100)
  name!: string;

  @IsNumber()
  @Min(0.1)
  @Max(MAX_WEIGHT)
  weight!: number;

  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  labelIds!: number[];

  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  stationIds!: number[];

  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  parentItemIds!: number[];

  /** Carriers only. */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  childItemIds?: number[];

  /** Carriers only. */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  maxItems?: number;

  /** Fuel tanks only. */
  @IsOptional()
  @IsNumber()
  @Min(0.1)
  @Max(MAX_WEIGHT)
  fullWeightOfFuel?: number;
}

export class CreateItemDto extends UpdateItemDto {
  @IsEnum(ItemType)
  type!: ItemType;
}
