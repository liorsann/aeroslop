import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/api';
import { configurationSlice } from '../configuration/configurationSlice';
import { dialogSlice } from '../ui/dialogSlice';

export const store = configureStore({
  reducer: {
    configuration: configurationSlice.reducer,
    dialog: dialogSlice.reducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (defaults) => defaults().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
