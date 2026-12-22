import { Button, Center, Spinner, Stack } from '@chakra-ui/react';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import {
  useGetAircraftQuery,
  useGetItemsQuery,
  useGetLabelsQuery,
  useGetStationsQuery,
} from './api/api';
import { errorMessage } from './api/errorMessage';
import type { Aircraft, Item, Label, Station } from './api/types';
import { ErrorAlert } from './ui/ErrorAlert';

/** The data that everything on the screen is built from. */
interface Catalog {
  aircraft: Aircraft;
  /** From left to right. */
  stations: Station[];
  labels: Label[];
  /** Items that can be added. */
  activeItems: Item[];
  /** All items, including deleted ones that saved configurations may still contain. */
  itemById: Map<number, Item>;
  stationById: Map<number, Station>;
  labelById: Map<number, Label>;
}

const CatalogContext = createContext<Catalog | null>(null);

const byId = <T extends { id: number }>(rows: T[]) =>
  new Map(rows.map((row) => [row.id, row]));

/** Loads the catalog and shows the site once all of it is there. */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const aircraft = useGetAircraftQuery();
  const stations = useGetStationsQuery();
  const labels = useGetLabelsQuery();
  const items = useGetItemsQuery();

  const catalog = useMemo<Catalog | null>(
    () =>
      aircraft.data && stations.data && labels.data && items.data
        ? {
            aircraft: aircraft.data,
            stations: stations.data,
            labels: labels.data,
            activeItems: items.data.filter((item) => !item.isDeleted),
            itemById: byId(items.data),
            stationById: byId(stations.data),
            labelById: byId(labels.data),
          }
        : null,
    [aircraft.data, stations.data, labels.data, items.data],
  );

  if (catalog) {
    return (
      <CatalogContext.Provider value={catalog}>
        {children}
      </CatalogContext.Provider>
    );
  }

  const queries = [aircraft, stations, labels, items];
  const error = queries.find((query) => query.error)?.error;
  return (
    <Center minH="100dvh" p="6">
      {error ? (
        <Stack maxW="sm" gap="4">
          <ErrorAlert>{errorMessage(error)}</ErrorAlert>
          <Button
            colorPalette="brand"
            loading={queries.some((query) => query.isFetching)}
            onClick={() =>
              queries.filter((q) => q.error).forEach((q) => void q.refetch())
            }
          >
            ניסיון נוסף
          </Button>
        </Stack>
      ) : (
        <Spinner size="lg" color="brand.solid" aria-label="טוען" />
      )}
    </Center>
  );
}

export function useCatalog(): Catalog {
  const catalog = useContext(CatalogContext);
  if (!catalog) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return catalog;
}
