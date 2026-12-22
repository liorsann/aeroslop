import { hasCycle } from './attachment-cycle.js';

const attachments = (...pairs: [number, number][]) =>
  pairs.map(([parentItemId, childItemId]) => ({ parentItemId, childItemId }));

describe('hasCycle', () => {
  it('accepts a normal pylon, rack and bomb structure', () => {
    expect(hasCycle(attachments([1, 2], [2, 3], [1, 3]))).toBe(false);
  });

  it('finds an item attached to itself', () => {
    expect(hasCycle(attachments([1, 1]))).toBe(true);
  });

  it('finds a cycle that goes through several items', () => {
    expect(hasCycle(attachments([5, 1], [1, 2], [2, 3], [3, 1]))).toBe(true);
  });
});
