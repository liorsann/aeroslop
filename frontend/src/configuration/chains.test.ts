import { describe, expect, it } from 'vitest';
import type { Item } from '../api/types';
import { canCarry, fuelOnBoard, maxQuantity, newNode } from './chains';

const item = (fields: Partial<Item>): Item => ({
  id: 1,
  name: 'item',
  type: 'ammunition',
  weight: 100,
  labelIds: [],
  stationIds: [],
  parentItemIds: [],
  childItemIds: [],
  maxItems: null,
  fullWeightOfFuel: null,
  isDeleted: false,
  ...fields,
});
const rack = item({ type: 'itemCarrier', maxItems: 3 });
const tank = item({ type: 'fuelTank', fullWeightOfFuel: 2000 });

describe('chains', () => {
  it('allows as many items as the carrier holds, one tank, and one per station', () => {
    expect(maxQuantity(item({}), rack)).toBe(3);
    expect(maxQuantity(tank, rack)).toBe(1);
    expect(maxQuantity(rack, null)).toBe(1);
  });

  it('does not allow a group of carriers that already hold something', () => {
    expect(maxQuantity(rack, rack, true)).toBe(1);
    expect(canCarry(newNode(rack, 2), rack)).toBe(false);
    expect(canCarry(newNode(rack, 1), rack)).toBe(true);
  });

  it('adds up internal fuel and the fuel in the tanks', () => {
    const aircraft = {
      name: '',
      emptyWeight: 1,
      internalFuel: 7000,
      maxTotalWeight: 1,
      maxAsymmetry: 1,
    };
    const chains = [
      { stationId: 1, nodes: [newNode(rack, 1), newNode(tank, 1)] },
    ];
    expect(fuelOnBoard(aircraft, chains)).toBe(9000);
  });
});
