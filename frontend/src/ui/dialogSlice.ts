import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Dialogs that can be opened after logging in. */
type NextDialog = 'save' | 'load' | 'catalog';

export type DialogState =
  | null
  /** What hangs on a station (parentIndex null) or on an item in its chain. */
  | { type: 'loads'; stationId: number; parentIndex: number | null }
  | { type: 'auth'; next?: NextDialog }
  | { type: NextDialog };

/** The site has a single screen. Everything else is a dialog above it, at most one at a time. */
export const dialogSlice = createSlice({
  name: 'dialog',
  initialState: null as DialogState,
  reducers: {
    dialogOpened: (_state, { payload }: PayloadAction<DialogState>) => payload,
    dialogClosed: () => null,
  },
});

export const { dialogOpened, dialogClosed } = dialogSlice.actions;
