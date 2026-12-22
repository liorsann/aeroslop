import type { Item } from '../api/types';
import { useCatalog } from '../catalogContext';

type Shape = 'pylon' | 'rack' | 'tank' | 'missile' | 'pod' | 'bomb';

interface Props {
  item: Item;
  /** How many to draw side by side. */
  quantity?: number;
  /** 0 to 1. Only drawn for fuel tanks. */
  fuelLevel?: number;
  width?: string;
}

const HEIGHT: Record<Shape, number> = {
  pylon: 34,
  rack: 20,
  tank: 48,
  missile: 38,
  pod: 36,
  bomb: 44,
};
const FUEL = '#d99a3d';
/** Beyond this many, single items would be too small to recognize. */
const MAX_DRAWN = 4;

/** An item the way it looks from behind the aircraft, like the drawing it hangs under. */
export function ItemGlyph({ item, quantity = 1, fuelLevel = 1, width }: Props) {
  const { labelById } = useCatalog();
  const shape = shapeOf(
    item,
    item.labelIds.map((id) => labelById.get(id)?.name),
  );
  const drawn = Math.min(quantity, MAX_DRAWN);
  const gap = 100 / (drawn + 1);
  const scale =
    drawn === 1 ? 1 : drawn === 2 ? 0.85 : drawn === 3 ? 0.68 : 0.52;
  const height = HEIGHT[shape];

  return (
    <svg
      viewBox={`0 0 100 ${height}`}
      width={width ?? '100%'}
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      {Array.from({ length: drawn }, (_, i) => (
        <g
          key={i}
          transform={`translate(${gap * (i + 1)} ${height / 2}) scale(${scale})`}
        >
          <ShapeDrawing shape={shape} fuelLevel={fuelLevel} />
        </g>
      ))}
    </svg>
  );
}

function shapeOf(item: Item, labels: (string | undefined)[]): Shape {
  switch (item.type) {
    case 'fuelTank':
      return 'tank';
    case 'itemCarrier':
      return labels.includes('Rack') ? 'rack' : 'pylon';
    case 'ammunition':
      if (labels.includes('Pod')) return 'pod';
      return labels.includes('AA') ? 'missile' : 'bomb';
  }
}

/** Drawn around (0, 0). */
function ShapeDrawing({
  shape,
  fuelLevel,
}: {
  shape: Shape;
  fuelLevel: number;
}) {
  switch (shape) {
    case 'pylon':
      return (
        <path
          d="M-9 -17H9L6 13Q5 17 0 17Q-5 17 -6 13Z"
          fill="#b9c3c8"
          stroke="#66767e"
          strokeWidth="1.5"
        />
      );
    case 'rack':
      return (
        <path
          d="M-5 -10H5V-5H24Q28 -5 28 0L25 7H15L13 2H5V10H-5V2H-13L-15 7H-25L-28 0Q-28 -5 -24 -5H-5Z"
          fill="#a5b1b7"
          stroke="#66767e"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    case 'tank':
      return <Tank fuelLevel={fuelLevel} />;
    case 'missile':
      return (
        <g stroke="#4f5f67" strokeWidth="1.5">
          <path d="M-13 -13L13 13M13 -13L-13 13" strokeWidth="2.5" />
          <circle r="7" fill="#e7ecee" />
          <circle r="2.5" fill="#4f5f67" stroke="none" />
        </g>
      );
    case 'pod':
      return (
        <g stroke="#4f5f67" strokeWidth="1.5">
          <circle r="15" fill="#d5dcdf" />
          <circle r="8" fill="#5f8ba6" />
          <path d="M-4 -4A6 6 0 0 1 2 -5.500" fill="none" stroke="#d6e4ee" />
        </g>
      );
    case 'bomb':
      return (
        <g stroke="#3f4526" strokeWidth="1.5">
          <path d="M-15 -15L15 15M15 -15L-15 15" strokeWidth="3" />
          <circle r="13" fill="#7a8050" />
          <circle r="5" fill="#5b6138" />
        </g>
      );
  }
}

function Tank({ fuelLevel }: { fuelLevel: number }) {
  const radius = 20;
  // The fuel is the part of the circle below its surface. A full circle has no such arc.
  const surface = radius - 2 * radius * Math.min(1, Math.max(0, fuelLevel));
  const halfWidth = Math.sqrt(Math.max(0, radius ** 2 - surface ** 2));
  const isMoreThanHalf = surface < 0 ? 1 : 0;
  return (
    <g>
      <path d="M-30 0H30" stroke="#66767e" strokeWidth="3" />
      <circle r={radius} fill={fuelLevel >= 1 ? FUEL : '#f4f6f7'} />
      {fuelLevel < 1 && (
        <path
          d={`M${-halfWidth} ${surface}A${radius} ${radius} 0 ${isMoreThanHalf} 0 ${halfWidth} ${surface}Z`}
          fill={FUEL}
        />
      )}
      <circle r={radius} fill="none" stroke="#66767e" strokeWidth="2" />
    </g>
  );
}
