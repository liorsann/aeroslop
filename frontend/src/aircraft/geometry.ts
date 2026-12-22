/**
 * The drawing shows the aircraft from behind, so that left is on the left. It is a diagram: the
 * stations are evenly spaced to leave room for their loads, and are not at their true distances.
 */
export const COLUMN_WIDTH = 100;
export const HEIGHT = 262;

/** Distance from the top of the drawing to the skin above the given column, where loads begin. */
export function attachmentY(column: number, columns: number): number {
  const fromCenter = Math.abs(column - (columns - 1) / 2);
  if (fromCenter === 0) {
    return 238;
  }
  if (fromCenter === 1) {
    return 206;
  }
  // The underside of the wing rises slightly towards the tip.
  return 169 - fromCenter * 2;
}
