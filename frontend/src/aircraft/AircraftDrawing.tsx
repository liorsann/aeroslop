import { COLUMN_WIDTH, HEIGHT } from './geometry';

const SAND = '#d8c39a';
const BROWN = '#ad8d63';
const GREEN = '#8c9a73';
const OUTLINE = '#5d5443';

const WING =
  'M550 142 L420 141 L24 147 Q14 149 14 151 Q14 153 24 154 L420 166 L550 168 L680 166 L1076 154 Q1086 153 1086 151 Q1086 149 1076 147 L680 141 Z';
const BODY =
  'M404 143 C446 138 470 124 492 108 C510 95 530 90 550 90 C570 90 590 95 608 108 C630 124 654 138 696 143 L692 166 C668 172 658 186 648 200 C626 228 590 238 550 238 C510 238 474 228 452 200 C442 186 432 172 408 166 Z';

/** The aircraft from behind. Only a picture: the stations over it are separate buttons. */
export function AircraftDrawing({ columns }: { columns: number }) {
  return (
    <svg
      viewBox={`0 0 ${columns * COLUMN_WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMin meet"
      aria-hidden="true"
      className="aircraft-drawing"
    >
      <defs>
        <clipPath id="wing-shape">
          <path d={WING} />
        </clipPath>
        <clipPath id="body-shape">
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* Horizontal stabilizers and ventral fins, behind everything else */}
      <g fill="#b39a72" stroke={OUTLINE} strokeWidth="1.5">
        <path d="M470 160 L226 187 L224 191 L470 176 Z" />
        <path d="M630 160 L874 187 L876 191 L630 176 Z" />
        <path d="M494 222 L470 254 L476 256 L508 230 Z" />
        <path d="M606 222 L630 254 L624 256 L592 230 Z" />
      </g>

      {/* Vertical tail */}
      <path
        d="M537 100 L546 8 Q550 3 554 8 L563 100 Z"
        fill={BROWN}
        stroke={OUTLINE}
        strokeWidth="1.5"
      />
      <path d="M545 22 L554.500 14 L557 40 L543 48 Z" fill={SAND} />

      <path d={WING} fill={SAND} />
      <g clipPath="url(#wing-shape)">
        <path d="M60 130 H168 L140 175 H40 Z" fill={BROWN} />
        <path d="M236 130 H330 L352 175 H214 Z" fill={GREEN} />
        <path d="M744 130 H830 L858 175 H760 Z" fill={BROWN} />
        <path d="M930 130 H1030 L1012 175 H902 Z" fill={GREEN} />
      </g>
      <path d={WING} fill="none" stroke={OUTLINE} strokeWidth="1.5" />

      <path d={BODY} fill={SAND} />
      <g clipPath="url(#body-shape)">
        <path d="M400 130 L500 96 L486 156 L430 190 L396 180 Z" fill={GREEN} />
        <path d="M596 84 L720 140 L700 176 L640 158 Z" fill={BROWN} />
        <path d="M440 214 L520 204 L600 250 L440 250 Z" fill={BROWN} />
      </g>
      <path d={BODY} fill="none" stroke={OUTLINE} strokeWidth="1.5" />

      {/* Engine nozzle */}
      <circle
        cx="550"
        cy="160"
        r="52"
        fill="#6d767b"
        stroke="#3d464b"
        strokeWidth="2"
      />
      <g stroke="#3d464b" strokeWidth="1.5">
        {Array.from({ length: 16 }, (_, i) => (
          <line
            key={i}
            x1="550"
            y1="125"
            x2="550"
            y2="109"
            transform={`rotate(${i * 22.5} 550 160)`}
          />
        ))}
      </g>
      <circle cx="550" cy="160" r="35" fill="#2b3236" />
      <circle cx="550" cy="160" r="21" fill="#454e53" />
      <circle cx="550" cy="160" r="8" fill="#22282b" />
    </svg>
  );
}
