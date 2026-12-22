/** Properties of the aircraft itself. Weights in lb, asymmetry in lb·ft. */
export interface Aircraft {
  name: string;
  /** Weight without fuel and without anything on the stations. */
  emptyWeight: number;
  /** Fuel in the aircraft's own tanks, assumed to be full at take-off. */
  internalFuel: number;
  /** Above these limits the site shows a warning. */
  maxTotalWeight: number;
  maxAsymmetry: number;
}

/**
 * Rounded demonstration figures, like the ones in `seed-data.ts`. Replace them with data from the
 * official technical publications before using any result for a real aircraft.
 */
export const F16I: Aircraft = {
  name: 'F-16I',
  emptyWeight: 21_000,
  internalFuel: 8_850,
  maxTotalWeight: 52_000,
  maxAsymmetry: 22_000,
};
