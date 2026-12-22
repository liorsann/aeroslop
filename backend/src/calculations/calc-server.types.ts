/** The contract of the calculation server (see calc-server/src/main/java/.../model). */

export interface LoadedItem {
  unitWeight: number;
  quantity: number;
  fuelWeight: number;
}

export interface SummaryRequest {
  aircraft: { emptyWeight: number; internalFuel: number };
  stations: {
    stationId: number;
    distanceFromCenter: number;
    items: LoadedItem[];
  }[];
  fuelConsumed: number;
}

export interface Asymmetry {
  leftMoment: number;
  rightMoment: number;
  value: number;
  heavySide: 'LEFT' | 'RIGHT' | 'NONE';
}

export interface SummaryResponse {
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
}

export interface ArrangementRequest {
  stations: { stationId: number; distanceFromCenter: number }[];
  loads: {
    loadId: number;
    items: LoadedItem[];
    currentStationId: number;
    allowedStationIds: number[];
  }[];
}

export interface ArrangementResponse {
  assignments: { loadId: number; stationId: number }[];
  asymmetry: Asymmetry;
  movedLoads: number;
}
