import { ItemType } from '../../items/item-type.js';

/**
 * Starting data for an empty database.
 *
 * Weights and distances are rounded figures of the kind found in public encyclopedic sources. They
 * exist so the system can be demonstrated. Replace them with data from the official technical
 * publications before using any result for a real aircraft.
 */

export const labels = [
  'AA',
  'AG',
  'Pylon',
  'Launcher',
  'Rack',
  'Fuel',
  'Pod',
  'GPS',
  'Laser',
  'Unguided',
  'Stand-off',
  'Anti-radar',
] as const;

type LabelName = (typeof labels)[number];

/** Ordered from left to right. Distances in ft from the centerline, left is negative. */
export const stations = [
  { name: '1', distanceFromCenter: -15.3 },
  { name: '2', distanceFromCenter: -13.1 },
  { name: '3', distanceFromCenter: -10 },
  { name: '4', distanceFromCenter: -5.9 },
  { name: '5L', distanceFromCenter: -2 },
  { name: '5', distanceFromCenter: 0 },
  { name: '5R', distanceFromCenter: 2 },
  { name: '6', distanceFromCenter: 5.9 },
  { name: '7', distanceFromCenter: 10 },
  { name: '8', distanceFromCenter: 13.1 },
  { name: '9', distanceFromCenter: 15.3 },
] as const;

type StationName = (typeof stations)[number]['name'];

interface SeedItemBase {
  name: string;
  weight: number;
  labels: LabelName[];
  /** Stations the item hangs on directly. Items that only hang on carriers have none. */
  stations?: StationName[];
}

export type SeedItem = SeedItemBase &
  (
    | { type: ItemType.Ammunition }
    | { type: ItemType.FuelTank; fullWeightOfFuel: number }
    | { type: ItemType.ItemCarrier; maxItems: number; carries: string[] }
  );

export const items: SeedItem[] = [
  // Pylons, launchers and racks
  {
    name: 'LAU-129 Launcher',
    type: ItemType.ItemCarrier,
    weight: 87,
    labels: ['Launcher', 'AA'],
    stations: ['1', '2', '8', '9'],
    maxItems: 1,
    carries: ['AIM-120C', 'AIM-9M', 'Python-5', 'Derby'],
  },
  {
    name: 'Wing Weapon Pylon',
    type: ItemType.ItemCarrier,
    weight: 290,
    labels: ['Pylon', 'AG'],
    stations: ['3', '4', '6', '7'],
    maxItems: 1,
    carries: [
      'TER-9A Rack',
      'BRU-57 Rack',
      'BRU-61 Rack',
      'LAU-117 Launcher',
      'LAU-118 Launcher',
      'MK-82',
      'MK-84',
      'GBU-10',
      'GBU-12',
      'GBU-31',
      'GBU-38',
      'SPICE-2000',
      'Delilah',
    ],
  },
  {
    name: 'Wing Tank Pylon',
    type: ItemType.ItemCarrier,
    weight: 310,
    labels: ['Pylon', 'Fuel'],
    stations: ['4', '6'],
    maxItems: 1,
    carries: ['370 Gal Tank', '600 Gal Tank'],
  },
  {
    name: 'Centerline Pylon',
    type: ItemType.ItemCarrier,
    weight: 170,
    labels: ['Pylon', 'Fuel', 'Pod'],
    stations: ['5'],
    maxItems: 1,
    carries: ['300 Gal Tank', 'ALQ-131 Pod'],
  },
  {
    name: 'TER-9A Rack',
    type: ItemType.ItemCarrier,
    weight: 93,
    labels: ['Rack', 'AG'],
    maxItems: 3,
    carries: ['MK-82', 'GBU-12'],
  },
  {
    name: 'BRU-57 Rack',
    type: ItemType.ItemCarrier,
    weight: 190,
    labels: ['Rack', 'AG', 'GPS'],
    maxItems: 2,
    carries: ['GBU-38'],
  },
  {
    name: 'BRU-61 Rack',
    type: ItemType.ItemCarrier,
    weight: 320,
    labels: ['Rack', 'AG', 'GPS'],
    maxItems: 4,
    carries: ['GBU-39'],
  },
  {
    name: 'LAU-117 Launcher',
    type: ItemType.ItemCarrier,
    weight: 135,
    labels: ['Launcher', 'AG'],
    maxItems: 1,
    carries: ['AGM-65D'],
  },
  {
    name: 'LAU-118 Launcher',
    type: ItemType.ItemCarrier,
    weight: 120,
    labels: ['Launcher', 'AG', 'Anti-radar'],
    maxItems: 1,
    carries: ['AGM-88'],
  },

  // Air-to-air
  {
    name: 'AIM-120C',
    type: ItemType.Ammunition,
    weight: 356,
    labels: ['AA'],
  },
  { name: 'AIM-9M', type: ItemType.Ammunition, weight: 190, labels: ['AA'] },
  { name: 'Python-5', type: ItemType.Ammunition, weight: 232, labels: ['AA'] },
  { name: 'Derby', type: ItemType.Ammunition, weight: 260, labels: ['AA'] },

  // Air-to-ground
  {
    name: 'MK-82',
    type: ItemType.Ammunition,
    weight: 510,
    labels: ['AG', 'Unguided'],
  },
  {
    name: 'MK-84',
    type: ItemType.Ammunition,
    weight: 1970,
    labels: ['AG', 'Unguided'],
  },
  {
    name: 'GBU-10',
    type: ItemType.Ammunition,
    weight: 2055,
    labels: ['AG', 'Laser'],
  },
  {
    name: 'GBU-12',
    type: ItemType.Ammunition,
    weight: 610,
    labels: ['AG', 'Laser'],
  },
  {
    name: 'GBU-31',
    type: ItemType.Ammunition,
    weight: 2036,
    labels: ['AG', 'GPS'],
  },
  {
    name: 'GBU-38',
    type: ItemType.Ammunition,
    weight: 558,
    labels: ['AG', 'GPS'],
  },
  {
    name: 'GBU-39',
    type: ItemType.Ammunition,
    weight: 285,
    labels: ['AG', 'GPS', 'Stand-off'],
  },
  {
    name: 'SPICE-2000',
    type: ItemType.Ammunition,
    weight: 2000,
    labels: ['AG', 'GPS', 'Stand-off'],
  },
  {
    name: 'Delilah',
    type: ItemType.Ammunition,
    weight: 412,
    labels: ['AG', 'Stand-off'],
  },
  { name: 'AGM-65D', type: ItemType.Ammunition, weight: 485, labels: ['AG'] },
  {
    name: 'AGM-88',
    type: ItemType.Ammunition,
    weight: 796,
    labels: ['AG', 'Anti-radar'],
  },

  // Pods
  {
    name: 'AAQ-13 Nav Pod',
    type: ItemType.Ammunition,
    weight: 451,
    labels: ['Pod'],
    stations: ['5L'],
  },
  {
    name: 'LITENING Pod',
    type: ItemType.Ammunition,
    weight: 458,
    labels: ['Pod', 'Laser'],
    stations: ['5L', '5R'],
  },
  {
    name: 'ALQ-131 Pod',
    type: ItemType.Ammunition,
    weight: 675,
    labels: ['Pod'],
  },

  // Fuel tanks: weight is the empty tank
  {
    name: '300 Gal Tank',
    type: ItemType.FuelTank,
    weight: 392,
    labels: ['Fuel'],
    fullWeightOfFuel: 2010,
  },
  {
    name: '370 Gal Tank',
    type: ItemType.FuelTank,
    weight: 531,
    labels: ['Fuel'],
    fullWeightOfFuel: 2479,
  },
  {
    name: '600 Gal Tank',
    type: ItemType.FuelTank,
    weight: 737,
    labels: ['Fuel'],
    fullWeightOfFuel: 4020,
  },
];
