import { LuPlus } from 'react-icons/lu';
import type { ChainNode, Problem, Station } from '../api/types';
import { useCatalog } from '../catalogContext';
import { canCarry, fuelLevel } from '../configuration/chains';
import { ItemGlyph } from '../items/ItemGlyph';
import { useAppDispatch } from '../store/store';
import { dialogOpened } from '../ui/dialogSlice';

interface Props {
  station: Station;
  nodes: ChainNode[];
  problems: Problem[];
  /** Distance from the top of the drawing to where loads begin. */
  offset: string;
}

/** One station and the chain that hangs under it. */
export function StationColumn({ station, nodes, problems, offset }: Props) {
  const { itemById } = useCatalog();
  const dispatch = useAppDispatch();
  const open = (parentIndex: number | null) =>
    dispatch(
      dialogOpened({ type: 'loads', stationId: station.id, parentIndex }),
    );

  const lastNode = nodes.at(-1);
  const hasRoom =
    !lastNode || canCarry(lastNode, itemById.get(lastNode.itemId)!);
  const lastIndex = nodes.length === 0 ? null : nodes.length - 1;

  return (
    <div
      className="station"
      role="group"
      aria-label={`תחנה ${station.name}`}
      style={{ paddingTop: offset }}
    >
      <button
        type="button"
        className="station-name"
        aria-label={`בחירת מטען לתחנה ${station.name}`}
        onClick={() => open(null)}
      >
        {station.name}
      </button>
      {nodes.map((node, index) => {
        const item = itemById.get(node.itemId)!;
        const problem = problems.find((p) => p.index === index);
        return (
          <button
            key={index}
            type="button"
            className="station-item"
            data-invalid={problem ? '' : undefined}
            title={problem?.message}
            onClick={() => open(index)}
          >
            <ItemGlyph
              item={item}
              quantity={node.numOfItems}
              fuelLevel={fuelLevel(node.fuelWeight, item)}
            />
            <span className="station-item-name">
              {item.name}
              {node.numOfItems > 1 && <strong> ×{node.numOfItems}</strong>}
            </span>
          </button>
        );
      })}
      {hasRoom && (
        <button
          type="button"
          className="station-add"
          aria-label={
            lastNode
              ? `הוספת מטען על ${itemById.get(lastNode.itemId)!.name}, תחנה ${station.name}`
              : `הוספת מטען לתחנה ${station.name}`
          }
          onClick={() => open(lastIndex)}
        >
          <LuPlus aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
