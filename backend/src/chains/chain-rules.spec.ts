import { ItemType } from '../items/item-type.js';
import { ItemView } from '../items/item-view.js';
import { findProblems, structureError } from './chain-rules.js';
import { ChainDto, NodeDto } from './chain.dto.js';

const STATION = 3;
const OTHER_STATION = 4;

const item = (id: number, fields: Partial<ItemView>): ItemView => ({
  id,
  name: `item ${id}`,
  type: ItemType.Ammunition,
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

const PYLON = 1;
const RACK = 2;
const BOMB = 3;
const TANK = 4;
const items = new Map(
  [
    item(PYLON, {
      type: ItemType.ItemCarrier,
      stationIds: [STATION],
      childItemIds: [RACK, TANK, BOMB],
      maxItems: 2,
    }),
    item(RACK, {
      type: ItemType.ItemCarrier,
      childItemIds: [BOMB],
      maxItems: 3,
    }),
    item(BOMB, {}),
    item(TANK, { type: ItemType.FuelTank, fullWeightOfFuel: 2000 }),
  ].map((view) => [view.id, view]),
);

const node = (
  itemId: number,
  { numOfItems = 1, fuelWeight = null }: Partial<NodeDto> = {},
) => ({ itemId, numOfItems, fuelWeight });

const chain = (
  stationId: number,
  ...nodes: Omit<NodeDto, 'index'>[]
): ChainDto => ({
  stationId,
  nodes: nodes.map((fields, index) => ({ index, ...fields })),
});

describe('structureError', () => {
  it('accepts consecutive indexes in any order', () => {
    const valid = chain(STATION, node(PYLON), node(RACK), node(BOMB));
    valid.nodes.reverse();
    expect(structureError([valid])).toBeNull();
  });

  it('rejects two chains on one station', () => {
    const chains = [chain(STATION, node(PYLON)), chain(STATION, node(PYLON))];
    expect(structureError(chains)).toContain('אותה תחנה');
  });

  it('rejects repeated indexes', () => {
    const repeated = chain(STATION, node(PYLON), node(BOMB));
    repeated.nodes[1].index = 0;
    expect(structureError([repeated])).toContain('אותו אינדקס');
  });

  it('rejects gaps between indexes', () => {
    const gap = chain(STATION, node(PYLON), node(BOMB));
    gap.nodes[1].index = 2;
    expect(structureError([gap])).toContain('רצופים');
  });
});

describe('findProblems', () => {
  const problemsOf = (...chains: ChainDto[]) =>
    findProblems(chains, items).map(({ index, message }) => [index, message]);

  it('accepts a pylon with a full rack', () => {
    expect(
      problemsOf(
        chain(STATION, node(PYLON), node(RACK), node(BOMB, { numOfItems: 3 })),
      ),
    ).toEqual([]);
  });

  it('accepts a full tank', () => {
    expect(
      problemsOf(chain(STATION, node(PYLON), node(TANK, { fuelWeight: 2000 }))),
    ).toEqual([]);
  });

  it.each([
    [
      'an item on a station it does not fit',
      chain(OTHER_STATION, node(PYLON)),
      0,
    ],
    [
      'several items directly on a station',
      chain(STATION, node(PYLON, { numOfItems: 2 })),
      0,
    ],
    [
      'an item on something that is not its carrier',
      chain(STATION, node(PYLON), node(BOMB), node(RACK)),
      2,
    ],
    [
      'more items than the carrier can hold',
      chain(STATION, node(PYLON), node(RACK), node(BOMB, { numOfItems: 4 })),
      2,
    ],
    [
      'an item under a group of carriers',
      chain(STATION, node(PYLON), node(RACK, { numOfItems: 2 }), node(BOMB)),
      2,
    ],
    [
      'more fuel than the tank holds',
      chain(STATION, node(PYLON), node(TANK, { fuelWeight: 2001 })),
      1,
    ],
    [
      'a tank without a fuel amount',
      chain(STATION, node(PYLON), node(TANK)),
      1,
    ],
    [
      'fuel in something that is not a tank',
      chain(STATION, node(PYLON), node(BOMB, { fuelWeight: 1 })),
      1,
    ],
    [
      'several tanks in one node',
      chain(STATION, node(PYLON), node(TANK, { fuelWeight: 1, numOfItems: 2 })),
      1,
    ],
  ])('reports %s', (_description, invalid, index) => {
    const problems = problemsOf(invalid);
    expect(problems).toHaveLength(1);
    expect(problems[0][0]).toBe(index);
  });
});
