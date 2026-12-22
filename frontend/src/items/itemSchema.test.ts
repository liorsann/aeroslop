import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { type ItemFormValues, itemSchema, toFormValues } from './itemSchema';

const values = (changes: Partial<ItemFormValues>): ItemFormValues => ({
  ...toFormValues(null, () => true),
  name: ' MK-82 ',
  weight: '510',
  stationIds: [3],
  ...changes,
});

const invalidFields = (changes: Partial<ItemFormValues>) => {
  const result = itemSchema.safeParse(values(changes));
  return result.success
    ? []
    : Object.keys(z.flattenError(result.error).fieldErrors);
};

describe('itemSchema', () => {
  it('converts text to numbers and drops fields of other types', () => {
    expect(itemSchema.parse(values({ maxItems: '3' }))).toEqual({
      name: 'MK-82',
      type: 'ammunition',
      weight: 510,
      labelIds: [],
      stationIds: [3],
      parentItemIds: [],
    });
  });

  it('requires the fields of the chosen type', () => {
    expect(invalidFields({ type: 'fuelTank' })).toEqual(['fullWeightOfFuel']);
    expect(invalidFields({ type: 'itemCarrier', maxItems: '0' })).toEqual([
      'maxItems',
    ]);
  });

  it.each(['', '0', '-1', 'heavy'])('rejects the weight "%s"', (weight) => {
    expect(invalidFields({ weight })).toEqual(['weight']);
  });

  it('requires something to hang the item on', () => {
    expect(invalidFields({ stationIds: [] })).toEqual(['stationIds']);
    expect(invalidFields({ stationIds: [], parentItemIds: [7] })).toEqual([]);
  });
});
