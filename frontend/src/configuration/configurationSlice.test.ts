import { describe, expect, it } from 'vitest';
import type { ChainNode } from '../api/types';
import {
  configurationCleared,
  configurationLoaded,
  configurationSlice,
  nodeAttached,
  nodeRemoved,
  savedCopyForgotten,
} from './configurationSlice';

const { reducer } = configurationSlice;
const node = (itemId: number): ChainNode => ({
  itemId,
  numOfItems: 1,
  fuelWeight: null,
});
const attach = (stationId: number, index: number, itemId: number) =>
  nodeAttached({ stationId, index, node: node(itemId) });

const pylonRackBomb = [
  attach(3, 0, 1),
  attach(3, 1, 2),
  attach(3, 2, 3),
].reduce(reducer, undefined);

const itemIds = (state = pylonRackBomb) =>
  state!.chains.map(({ nodes }) => nodes.map(({ itemId }) => itemId));

describe('configurationSlice', () => {
  it('builds a chain from the aircraft outwards', () => {
    expect(itemIds()).toEqual([[1, 2, 3]]);
    expect(pylonRackBomb!.hasUnsavedChanges).toBe(true);
  });

  it('drops everything below an item that is replaced', () => {
    expect(itemIds(reducer(pylonRackBomb, attach(3, 1, 9)))).toEqual([[1, 9]]);
  });

  it('removes an item with everything that hangs on it', () => {
    const removed = reducer(
      pylonRackBomb,
      nodeRemoved({ stationId: 3, index: 1 }),
    );
    expect(itemIds(removed)).toEqual([[1]]);
  });

  it('forgets a station when nothing is left on it', () => {
    const removed = reducer(
      pylonRackBomb,
      nodeRemoved({ stationId: 3, index: 0 }),
    );
    expect(removed.chains).toEqual([]);
  });

  it('keeps the loads when the saved copy is gone', () => {
    const loaded = reducer(
      undefined,
      configurationLoaded({
        id: 5,
        name: 'Strike',
        chains: pylonRackBomb!.chains,
      }),
    );
    expect(loaded.hasUnsavedChanges).toBe(false);
    const forgotten = reducer(loaded, savedCopyForgotten());
    expect(forgotten).toMatchObject({ id: null, hasUnsavedChanges: true });
    expect(itemIds(forgotten)).toEqual([[1, 2, 3]]);
  });

  it('starts over when cleared', () => {
    expect(reducer(pylonRackBomb, configurationCleared())).toEqual(
      reducer(undefined, { type: 'init' }),
    );
  });
});
