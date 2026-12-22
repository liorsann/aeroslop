import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

/** One link in a chain. Index 0 hangs on the station, index 1 hangs on index 0, and so on. */
export class NodeDto {
  @IsInt()
  @Min(0)
  index!: number;

  @IsInt()
  itemId!: number;

  @IsInt()
  @Min(1)
  @Max(100)
  numOfItems = 1;

  /** Fuel in the tank in lb. Null for anything that is not a fuel tank. */
  @IsOptional()
  @IsNumber()
  @Min(0)
  fuelWeight: number | null = null;
}

/** Everything that hangs under one station. */
export class ChainDto {
  @IsInt()
  stationId!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => NodeDto)
  nodes!: NodeDto[];
}

/** Base for requests that describe what the aircraft carries. */
export class ChainsDto {
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => ChainDto)
  chains!: ChainDto[];
}
