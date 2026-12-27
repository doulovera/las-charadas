import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../theme';
import type { ResolvedDeck } from '../types';

/** Where the mime deck's stripes run along the rim, as shares of the radius. */
const MIME_RINGS = [0.95, 0.89];
/** How far out a mime label can reach without touching the stripes. */
export const MIME_LABEL_LIMIT = 0.85;

function point(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return `${radius * Math.sin(radians)} ${-radius * Math.cos(radians)}`;
}

/** One segment per deck, clockwise from the top. */
export function WheelFace({ decks, size, detailed = false }: { decks: ResolvedDeck[]; size: number; detailed?: boolean }) {
  const radius = 98;
  const step = 360 / decks.length;
  return (
    <Svg height={size} viewBox="-100 -100 200 200" width={size}>
      {decks.map((deck, index) => (
        <Path
          key={deck.id}
          d={`M0 0L${point(index * step, radius)}A${radius} ${radius} 0 0 1 ${point((index + 1) * step, radius)}Z`}
          fill={deck.color}
          stroke={colors.paper}
          strokeWidth={detailed ? 2 : 10}
        />
      ))}
      {detailed
        ? decks.map((deck, index) =>
            deck.silent
              ? MIME_RINGS.map((ring) => (
                  <Path
                    key={`${deck.id}-${ring}`}
                    d={`M${point(index * step + 1, radius * ring)}A${radius * ring} ${radius * ring} 0 0 1 ${point((index + 1) * step - 1, radius * ring)}`}
                    fill="none"
                    stroke={colors.paper}
                    strokeWidth={3}
                  />
                ))
              : null,
          )
        : <Circle fill={colors.paper} r={28} />}
    </Svg>
  );
}
