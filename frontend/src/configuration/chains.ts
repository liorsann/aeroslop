import type { Aircraft, Chain, ChainNode, Item } from '../api/types';

/** A tank starts full; anything else has no fuel. */
export const newNode = (item: Item, numOfItems: number): ChainNode => ({
  itemId: item.id,
  numOfItems,
  fuelWeight: item.fullWeightOfFuel,
});

/** Whether other items can be hung on this node. */
export const canCarry = (node: ChainNode, item: Item) =>
  // Under a group of carriers it would be unclear which of them holds the item.
  item.type === 'itemCarrier' && node.numOfItems === 1;

/**
 * How many of an item can hang in one place.
 *
 * @param parent the carrier it hangs on, or null when it hangs directly on a station
 */
export function maxQuantity(
  item: Item,
  parent: Item | null,
  hasSomethingBelow = false,
): number {
  // Every tank is a separate node, because each can hold a different amount of fuel.
  return parent === null || item.type === 'fuelTank' || hasSomethingBelow
    ? 1
    : (parent.maxItems ?? 1);
}

/** All the fuel that could be burned in flight. */
export const fuelOnBoard = (aircraft: Aircraft, chains: Chain[]) =>
  chains
    .flatMap(({ nodes }) => nodes)
    .reduce((sum, node) => sum + (node.fuelWeight ?? 0), aircraft.internalFuel);

/** How full a tank is, from 0 to 1. Anything that is not a tank counts as full. */
export const fuelLevel = (fuelWeight: number | null, item: Item) =>
  fuelWeight !== null && item.fullWeightOfFuel
    ? fuelWeight / item.fullWeightOfFuel
    : 1;
