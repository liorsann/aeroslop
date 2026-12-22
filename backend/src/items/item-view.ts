import { ItemType } from './item-type.js';

/** An item together with everything it is related to, as the API returns it. */
export interface ItemView {
  id: number;
  name: string;
  type: ItemType;
  weight: number;
  labelIds: number[];
  /** Stations the item can hang on directly. */
  stationIds: number[];
  /** Carriers the item can hang on. */
  parentItemIds: number[];
  /** Items that can hang on this one. Always empty unless this is a carrier. */
  childItemIds: number[];
  /** Carriers only: how many items can hang on it at once. */
  maxItems: number | null;
  /** Fuel tanks only: weight of the fuel in a full tank. */
  fullWeightOfFuel: number | null;
  /** Deleted items stay visible in configurations that already use them. */
  isDeleted: boolean;
}
