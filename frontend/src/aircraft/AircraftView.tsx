import type { Problem } from '../api/types';
import { useCatalog } from '../catalogContext';
import { useAppSelector } from '../store/store';
import { AircraftDrawing } from './AircraftDrawing';
import { attachmentY, COLUMN_WIDTH } from './geometry';
import { StationColumn } from './StationColumn';
import './aircraft.css';

/** The aircraft with everything that hangs on it. Left on the screen is left on the aircraft. */
export function AircraftView({ problems }: { problems: Problem[] }) {
  const { stations } = useCatalog();
  const chains = useAppSelector(({ configuration }) => configuration.chains);
  const columns = stations.length;
  return (
    <div className="aircraft" dir="ltr">
      <div className="aircraft-canvas">
        <AircraftDrawing columns={columns} />
        <div
          className="aircraft-stations"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {stations.map((station, column) => (
            <StationColumn
              key={station.id}
              station={station}
              nodes={
                chains.find(({ stationId }) => stationId === station.id)
                  ?.nodes ?? []
              }
              problems={problems.filter((p) => p.stationId === station.id)}
              // Padding in percent is relative to the width of the column, so this holds at every size.
              offset={`${(attachmentY(column, columns) / COLUMN_WIDTH) * 100}%`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
