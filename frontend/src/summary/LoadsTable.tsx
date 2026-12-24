import {
  CellStyleModule,
  ClientSideRowModelModule,
  type ColDef,
  ModuleRegistry,
  PinnedRowModule,
  themeQuartz,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useMemo } from 'react';
import type { Summary } from '../api/types';
import { useCatalog } from '../catalogContext';
import { ITEM_TYPE_NAMES } from '../items/itemTypes';
import { useAppDispatch, useAppSelector } from '../store/store';
import { dialogOpened } from '../ui/dialogSlice';
import { formatDistance, formatMoment, formatWeight } from '../ui/format';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  CellStyleModule,
  PinnedRowModule,
]);

const theme = themeQuartz.withParams({
  accentColor: '#2b648b',
  fontFamily: 'inherit',
  foregroundColor: '#16252d',
  headerBackgroundColor: '#eef4f8',
  borderColor: '#c8d2d6',
  wrapperBorder: false,
  wrapperBorderRadius: '8px',
  rowHeight: 31,
  headerHeight: 34,
});

interface Row {
  id: string;
  /** Missing in the row of totals. */
  place?: { stationId: number; index: number };
  station: string;
  item: string;
  type: string;
  quantity: number | null;
  unitWeight: number | null;
  fuel: number | null;
  distance: number | null;
  /** Calculated by the server, so missing until it answers. */
  weight: number | undefined;
  moment: number | undefined;
}

const number = (format: (value: number) => string) => ({
  valueFormatter: ({ value }: { value: number | null | undefined }) =>
    value === null ? '' : value === undefined ? '…' : format(value),
});

const COLUMNS: ColDef<Row>[] = [
  { field: 'station', headerName: 'תחנה', flex: 0.7 },
  {
    field: 'item',
    headerName: 'מטען',
    flex: 1.8,
    minWidth: 180,
    cellRenderer: ({ value }: { value: string }) => <bdi>{value}</bdi>,
  },
  { field: 'type', headerName: 'סוג', flex: 1.2, minWidth: 120 },
  { field: 'quantity', headerName: 'כמות', flex: 0.7 },
  {
    field: 'unitWeight',
    headerName: 'משקל יחידה',
    ...number(formatWeight),
  },
  { field: 'fuel', headerName: 'דלק', ...number(formatWeight) },
  { field: 'weight', headerName: 'משקל כולל', ...number(formatWeight) },
  {
    field: 'distance',
    headerName: 'מרחק מהמרכז',
    ...number(formatDistance),
  },
  {
    field: 'moment',
    headerName: 'מומנט (מינוס = שמאל)',
    flex: 1.3,
    minWidth: 170,
    ...number(formatMoment),
  },
];

const DEFAULT_COLUMN: ColDef<Row> = {
  flex: 1,
  // Wide enough for the values. On a phone the table scrolls sideways instead of cutting them off.
  minWidth: 100,
  sortable: false,
  resizable: false,
  suppressMovable: true,
};

/** Everything on the aircraft, from left to right. Always visible at the bottom of the screen. */
export function LoadsTable({ summary }: { summary: Summary | undefined }) {
  const { stations, itemById } = useCatalog();
  const dispatch = useAppDispatch();
  const chains = useAppSelector(({ configuration }) => configuration.chains);

  const rows = useMemo<Row[]>(
    () =>
      stations.flatMap((station) => {
        const chain = chains.find(({ stationId }) => stationId === station.id);
        const results = summary?.stations.find(
          ({ stationId }) => stationId === station.id,
        );
        return (chain?.nodes ?? []).map((node, index) => {
          const item = itemById.get(node.itemId)!;
          return {
            id: `${station.id}-${index}`,
            place: { stationId: station.id, index },
            station: station.name,
            item: item.name,
            type: ITEM_TYPE_NAMES[item.type],
            quantity: node.numOfItems,
            unitWeight: item.weight,
            fuel: node.fuelWeight,
            distance: station.distanceFromCenter,
            weight: results?.items[index]?.weight,
            moment: results?.items[index]?.moment,
          };
        });
      }),
    [stations, chains, itemById, summary],
  );

  const totals = useMemo<Row[]>(
    () =>
      rows.length === 0
        ? []
        : [
            {
              id: 'totals',
              station: 'סה״כ',
              item: '',
              type: '',
              quantity: null,
              unitWeight: null,
              fuel: null,
              distance: null,
              weight: summary?.loadsWeight,
              moment:
                summary &&
                summary.asymmetry.rightMoment - summary.asymmetry.leftMoment,
            },
          ],
    [rows, summary],
  );

  return (
    <section className="panel loads-table" aria-label="טבלת המטענים">
      <AgGridReact<Row>
        theme={theme}
        enableRtl
        columnDefs={COLUMNS}
        defaultColDef={DEFAULT_COLUMN}
        rowData={rows}
        pinnedBottomRowData={totals}
        getRowId={({ data }) => data.id}
        onRowClicked={({ data }) =>
          data?.place &&
          dispatch(
            dialogOpened({
              type: 'loads',
              stationId: data.place.stationId,
              parentIndex: data.place.index,
            }),
          )
        }
        overlayNoRowsTemplate="עוד אין מטענים על המטוס. לחצו על תחנה כדי להוסיף."
      />
    </section>
  );
}
