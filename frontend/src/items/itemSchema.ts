import { z } from 'zod';
import type { Item, ItemType } from '../api/types';

/** What the form holds while it is being filled in: numbers are still text. */
export interface ItemFormValues {
  name: string;
  type: ItemType;
  weight: string;
  labelIds: number[];
  stationIds: number[];
  parentItemIds: number[];
  maxItems: string;
  childItemIds: number[];
  fullWeightOfFuel: string;
}

const NOT_A_NUMBER = 'צריך להזין מספר';
const weight = z.coerce
  .number({ error: NOT_A_NUMBER })
  .min(0.1, 'המשקל צריך להיות גדול מ-0')
  .max(100_000, 'המשקל גדול מדי');
const ids = z.array(z.number());

const shared = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'צריך לתת למטען שם')
    .max(100, 'השם ארוך מ-100 תווים'),
  weight,
  labelIds: ids,
  stationIds: ids,
  parentItemIds: ids,
});

/** Turns the form into what the server expects, keeping only the fields that fit the type. */
export const itemSchema = z
  .discriminatedUnion('type', [
    shared.extend({ type: z.literal('ammunition') }),
    shared.extend({ type: z.literal('fuelTank'), fullWeightOfFuel: weight }),
    shared.extend({
      type: z.literal('itemCarrier'),
      maxItems: z.coerce
        .number({ error: NOT_A_NUMBER })
        .int('צריך להזין מספר שלם')
        .min(1, 'נושא מטען צריך לשאת לפחות מטען אחד')
        .max(20, 'עד 20 מטענים'),
      childItemIds: ids,
    }),
  ])
  .refine((item) => item.stationIds.length + item.parentItemIds.length > 0, {
    path: ['stationIds'],
    error: 'צריך לבחור לפחות תחנה אחת או נושא מטען אחד',
  });

/**
 * @param isActive says whether an item still exists. Relations to deleted items are kept by the
 *   server and are not shown in the form.
 */
export function toFormValues(
  item: Item | null,
  isActive: (itemId: number) => boolean,
): ItemFormValues {
  return {
    name: item?.name ?? '',
    type: item?.type ?? 'ammunition',
    weight: item ? String(item.weight) : '',
    labelIds: item?.labelIds ?? [],
    stationIds: item?.stationIds ?? [],
    parentItemIds: item?.parentItemIds.filter(isActive) ?? [],
    maxItems: String(item?.maxItems ?? 1),
    childItemIds: item?.childItemIds.filter(isActive) ?? [],
    fullWeightOfFuel: String(item?.fullWeightOfFuel ?? ''),
  };
}
