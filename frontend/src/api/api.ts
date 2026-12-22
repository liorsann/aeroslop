import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type {
  Aircraft,
  Arrangement,
  Chain,
  Configuration,
  ConfigurationSummary,
  Credentials,
  IndexedChain,
  Item,
  ItemFields,
  ItemType,
  Label,
  Station,
  Summary,
  User,
} from './types';

const fetchFromServer = fetchBaseQuery({ baseUrl: '/api' });

/** Any 401 means the session is over, so the site checks again who is logged in. */
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, queryApi, options) => {
  const result = await fetchFromServer(args, queryApi, options);
  if (result.error?.status === 401 && queryApi.endpoint !== 'login') {
    queryApi.dispatch(api.util.invalidateTags(['Session']));
  }
  return result;
};

const withIndexes = (chains: Chain[]): IndexedChain[] =>
  chains.map(({ stationId, nodes }) => ({
    stationId,
    nodes: nodes.map((node, index) => ({ ...node, index })),
  }));

export const withoutIndexes = (chains: IndexedChain[]): Chain[] =>
  chains.map(({ stationId, nodes }) => ({
    stationId,
    nodes: nodes.map(({ itemId, numOfItems, fuelWeight }) => ({
      itemId,
      numOfItems,
      fuelWeight,
    })),
  }));

export const api = createApi({
  baseQuery,
  tagTypes: ['Item', 'Session', 'Configuration'],
  endpoints: (build) => ({
    getAircraft: build.query<Aircraft, void>({ query: () => 'aircraft' }),
    getStations: build.query<Station[], void>({ query: () => 'stations' }),
    getLabels: build.query<Label[], void>({ query: () => 'labels' }),

    getItems: build.query<Item[], void>({
      query: () => 'items',
      providesTags: ['Item'],
    }),
    createItem: build.mutation<Item, ItemFields & { type: ItemType }>({
      query: (body) => ({ url: 'items', method: 'POST', body }),
      invalidatesTags: (item) => (item ? ['Item'] : []),
    }),
    updateItem: build.mutation<Item, { id: number; fields: ItemFields }>({
      query: ({ id, fields }) => ({
        url: `items/${id}`,
        method: 'PUT',
        body: fields,
      }),
      invalidatesTags: (item) => (item ? ['Item'] : []),
    }),
    deleteItem: build.mutation<null, number>({
      query: (id) => ({ url: `items/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Item'],
    }),

    getSummary: build.query<Summary, { chains: Chain[]; fuelConsumed: number }>(
      {
        query: ({ chains, fuelConsumed }) => ({
          url: 'calculations/summary',
          method: 'POST',
          body: { chains: withIndexes(chains), fuelConsumed },
        }),
        // Editing an item changes the result for every configuration that contains it.
        providesTags: ['Item'],
        keepUnusedDataFor: 10,
      },
    ),
    arrange: build.mutation<Arrangement, Chain[]>({
      query: (chains) => ({
        url: 'calculations/arrangement',
        method: 'POST',
        body: { chains: withIndexes(chains) },
      }),
    }),

    getSession: build.query<{ user: User | null }, void>({
      query: () => 'auth/session',
      providesTags: ['Session'],
    }),
    login: build.mutation<{ user: User }, Credentials>({
      query: (body) => ({ url: 'auth/login', method: 'POST', body }),
      invalidatesTags: (session) =>
        session ? ['Session', 'Configuration'] : [],
    }),
    register: build.mutation<{ user: User }, Credentials>({
      query: (body) => ({ url: 'auth/register', method: 'POST', body }),
      invalidatesTags: (session) =>
        session ? ['Session', 'Configuration'] : [],
    }),
    logout: build.mutation<null, void>({
      query: () => ({ url: 'auth/logout', method: 'POST' }),
      invalidatesTags: ['Session', 'Configuration'],
    }),

    getConfigurations: build.query<ConfigurationSummary[], void>({
      query: () => 'configurations',
      providesTags: ['Configuration'],
    }),
    getConfiguration: build.query<Configuration, number>({
      query: (id) => `configurations/${id}`,
      providesTags: ['Configuration'],
    }),
    createConfiguration: build.mutation<
      Configuration,
      { name: string; chains: Chain[] }
    >({
      query: ({ name, chains }) => ({
        url: 'configurations',
        method: 'POST',
        body: { name, chains: withIndexes(chains) },
      }),
      invalidatesTags: (saved) => (saved ? ['Configuration'] : []),
    }),
    updateConfiguration: build.mutation<
      Configuration,
      { id: number; name: string; chains: Chain[] }
    >({
      query: ({ id, name, chains }) => ({
        url: `configurations/${id}`,
        method: 'PUT',
        body: { name, chains: withIndexes(chains) },
      }),
      invalidatesTags: (saved) => (saved ? ['Configuration'] : []),
    }),
    deleteConfiguration: build.mutation<null, number>({
      query: (id) => ({ url: `configurations/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Configuration'],
    }),
  }),
});

export const {
  useGetAircraftQuery,
  useGetStationsQuery,
  useGetLabelsQuery,
  useGetItemsQuery,
  useCreateItemMutation,
  useUpdateItemMutation,
  useDeleteItemMutation,
  useGetSummaryQuery,
  useArrangeMutation,
  useGetSessionQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetConfigurationsQuery,
  useLazyGetConfigurationQuery,
  useCreateConfigurationMutation,
  useUpdateConfigurationMutation,
  useDeleteConfigurationMutation,
} = api;
