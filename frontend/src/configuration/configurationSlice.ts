import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Chain, ChainNode } from '../api/types';

/** The configuration that is currently on the screen. */
export interface ConfigurationState {
  /** Set once the configuration has been saved or loaded. */
  id: number | null;
  name: string | null;
  chains: Chain[];
  /** Fuel burned by the time of landing, in lb. */
  fuelConsumed: number;
  hasUnsavedChanges: boolean;
}

const initialState: ConfigurationState = {
  id: null,
  name: null,
  chains: [],
  fuelConsumed: 0,
  hasUnsavedChanges: false,
};

interface NodePosition {
  stationId: number;
  index: number;
}

const findNode = (
  state: ConfigurationState,
  { stationId, index }: NodePosition,
) => state.chains.find((chain) => chain.stationId === stationId)?.nodes[index];

export const configurationSlice = createSlice({
  name: 'configuration',
  initialState,
  reducers: {
    /** Hangs an item at the given place. Whatever was there, and everything below it, comes off. */
    nodeAttached(
      state,
      { payload }: PayloadAction<NodePosition & { node: ChainNode }>,
    ) {
      let chain = state.chains.find((c) => c.stationId === payload.stationId);
      if (!chain) {
        chain = { stationId: payload.stationId, nodes: [] };
        state.chains.push(chain);
      }
      chain.nodes.splice(payload.index, Infinity, payload.node);
      state.hasUnsavedChanges = true;
    },
    /** Takes an item off, together with everything that hangs on it. */
    nodeRemoved(state, { payload }: PayloadAction<NodePosition>) {
      const chain = state.chains.find((c) => c.stationId === payload.stationId);
      chain?.nodes.splice(payload.index);
      state.chains = state.chains.filter(({ nodes }) => nodes.length > 0);
      state.hasUnsavedChanges = true;
    },
    numOfItemsChanged(
      state,
      { payload }: PayloadAction<NodePosition & { numOfItems: number }>,
    ) {
      const node = findNode(state, payload);
      if (node) {
        node.numOfItems = payload.numOfItems;
        state.hasUnsavedChanges = true;
      }
    },
    fuelWeightChanged(
      state,
      { payload }: PayloadAction<NodePosition & { fuelWeight: number }>,
    ) {
      const node = findNode(state, payload);
      if (node) {
        node.fuelWeight = payload.fuelWeight;
        state.hasUnsavedChanges = true;
      }
    },
    chainsReplaced(state, { payload }: PayloadAction<Chain[]>) {
      state.chains = payload;
      state.hasUnsavedChanges = true;
    },
    fuelConsumedChanged(state, { payload }: PayloadAction<number>) {
      state.fuelConsumed = payload;
    },
    configurationLoaded(
      state,
      { payload }: PayloadAction<{ id: number; name: string; chains: Chain[] }>,
    ) {
      state.id = payload.id;
      state.name = payload.name;
      state.chains = payload.chains;
      state.hasUnsavedChanges = false;
    },
    /** The saved copy is gone or belongs to someone else now. What is on the aircraft stays. */
    savedCopyForgotten(state) {
      state.id = null;
      state.name = null;
      state.hasUnsavedChanges = state.chains.length > 0;
    },
    configurationCleared: () => initialState,
  },
});

export const {
  nodeAttached,
  nodeRemoved,
  numOfItemsChanged,
  fuelWeightChanged,
  chainsReplaced,
  fuelConsumedChanged,
  configurationLoaded,
  savedCopyForgotten,
  configurationCleared,
} = configurationSlice.actions;
