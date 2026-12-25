import { StyleSheet } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { colors, deckPalette } from '../theme';

const KERNELS = [
  { x: 96, y: 86, rotate: 10, scale: 1 },
  { x: 140, y: 62, rotate: -30, scale: 1.1 },
  { x: 188, y: 58, rotate: 40, scale: 1.1 },
  { x: 232, y: 80, rotate: 95, scale: 1 },
  { x: 118, y: 104, rotate: 70, scale: 1.1 },
  { x: 164, y: 92, rotate: 0, scale: 1.15 },
  { x: 210, y: 102, rotate: -60, scale: 1.1 },
  { x: 76, y: 112, rotate: 130, scale: 0.9 },
  { x: 252, y: 108, rotate: 20, scale: 0.9 },
  { x: 56, y: 40, rotate: 50, scale: 0.85 },
  { x: 272, y: 34, rotate: -20, scale: 0.9 },
  { x: 170, y: 20, rotate: 160, scale: 0.85 },
];
const STRIPES = [
  'M66 116H94L109.7 262H88Z',
  'M122 116H150L153.1 262H131.4Z',
  'M178 116H206L196.6 262H174.9Z',
  'M234 116H262L240 262H218.3Z',
];
const BOX = 'M66 116H262L240 262H88Z';

export function PopcornBox() {
  return (
    <Svg accessible accessibilityLabel="Una caja de palomitas de maíz" accessibilityRole="image" height="100%" style={StyleSheet.absoluteFill} viewBox="10 0 310 268" width="100%">
      {KERNELS.map(({ x, y, rotate, scale }) => (
        <G key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
          <Path
            d="M-20 6C-32 4-32-14-19-15C-18-29 0-32 5-21C16-30 31-19 24-7C35 0 28 17 16 15C11 27-6 27-9 17C-16 20-24 14-20 6Z"
            fill={colors.paper}
            stroke={colors.ink}
            strokeLinejoin="round"
            strokeWidth={3.5}
          />
          <Path d="M-7-3C-4 3 4 3 7-4M2 1V9" fill="none" stroke={deckPalette.marigold.back} strokeLinecap="round" strokeWidth={4} />
        </G>
      ))}
      <Path d={BOX} fill={colors.paper} />
      {STRIPES.map((stripe) => <Path key={stripe} d={stripe} fill={deckPalette.tomato.color} />)}
      <Path d={BOX} fill="none" stroke={colors.ink} strokeLinejoin="round" strokeWidth={4} />
    </Svg>
  );
}
