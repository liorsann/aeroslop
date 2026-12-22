/** What the server sends and receives. Weights in lb, distances in ft, moments in lb·ft. */

export type ItemType = 'itemCarrier' | 'ammunition' | 'fuelTank';

export interface Aircraft {
  name: string;
  emptyWeight: number;
  internalFuel: number;
  maxTotalWeight: number;
  maxAsymmetry: number;
}

export interface Station {
  id: number;
  name: string;
  /** 1 is the leftmost station. */
  position: number;
  /** Negative on the left side. */
  distanceFromCenter: number;
}

export interface Label {
  id: number;
  name: string;
}

export interface Item {
  id: number;
  name: string;
  type: ItemType;
  weight: number;
  labelIds: number[];
  stationIds: number[];
  parentItemIds: number[];
  childItemIds: number[];
  maxItems: number | null;
  fullWeightOfFuel: number | null;
  /** Deleted items are still shown where they are already used, but cannot be added. */
  isDeleted: boolean;
}

export interface ItemFields {
  name: string;
  weight: number;
  labelIds: number[];
  stationIds: number[];
  parentItemIds: number[];
  childItemIds?: number[];
  maxItems?: number;
  fullWeightOfFuel?: number;
}

export interface ChainNode {
  itemId: number;
  numOfItems: number;
  /** Null for anything that is not a fuel tank. */
  fuelWeight: number | null;
}

/** Everything that hangs under one station, ordered from the aircraft outwards. */
export interface Chain {
  stationId: number;
  nodes: ChainNode[];
}

/** The server also wants the position of every node spelled out. */
export interface IndexedChain {
  stationId: number;
  nodes: (ChainNode & { index: number })[];
}

export interface Asymmetry {
  leftMoment: number;
  rightMoment: number;
  value: number;
  heavySide: 'LEFT' | 'RIGHT' | 'NONE';
}

export interface Problem {
  stationId: number;
  index: number;
  message: string;
}

export interface Summary {
  totalWeight: number;
  landingWeight: number;
  loadsWeight: number;
  totalFuel: number;
  asymmetry: Asymmetry;
  stations: {
    stationId: number;
    weight: number;
    moment: number;
    items: { weight: number; moment: number }[];
  }[];
  problems: Problem[];
}

export interface Arrangement {
  chains: IndexedChain[];
  asymmetry: Asymmetry;
  movedLoads: number;
}

export interface ConfigurationSummary {
  id: number;
  name: string;
  updatedAt: string;
}

export interface Configuration extends ConfigurationSummary {
  chains: IndexedChain[];
}

export interface User {
  id: number;
  username: string;
}

export interface Credentials {
  username: string;
  password: string;
}
