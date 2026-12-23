import { Platform, TextStyle, ViewStyle } from 'react-native';

// Chivo, by Omnibus-Type (Buenos Aires). One family for everything:
// Black for anything that has to be read from across a room, Regular/Medium for the rest.
export const fonts = {
  black: 'Chivo_900Black',
  extraBold: 'Chivo_800ExtraBold',
  bold: 'Chivo_700Bold',
  medium: 'Chivo_500Medium',
  regular: 'Chivo_400Regular',
};

export const colors = {
  // The table the cards sit on.
  table: '#E6E9EE',
  paper: '#FFFFFF',
  ink: '#141A33',
  muted: '#596079',
  line: '#C9CFDA',
  lineSoft: '#DCE0E7',
  // Round outcomes.
  correct: '#12916A',
  correctSoft: '#D5EEE5',
  pass: '#141A33',
  urgent: '#E8452C',
  white: '#FFFFFF',
};

// Deck faces. `back` is the darker card edge that shows under the stack.
export const deckPalette = {
  tomato: { color: '#E8452C', back: '#A3301C', onColor: '#FFFFFF' },
  marigold: { color: '#F7B526', back: '#B98306', onColor: '#141A33' },
  // Mime: worn with MimeStripes by the decks that are played without speaking.
  mime: { color: '#141A33', back: '#070A18', onColor: '#FFFFFF' },
  cobalt: { color: '#3150D6', back: '#1D3392', onColor: '#FFFFFF' },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  card: 16,
  pill: 999,
};

// Printed-card shadow: a hard edge, no blur.
export const hardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 0,
  },
  default: { elevation: 2 },
});

export const typography = {
  display: {
    fontFamily: fonts.black,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -1.6,
  } satisfies TextStyle,
  title: {
    fontFamily: fonts.black,
    fontSize: 32,
    lineHeight: 35,
    letterSpacing: -1,
  } satisfies TextStyle,
  heading: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  body: {
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 25,
  } satisfies TextStyle,
  bodyStrong: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 23,
  } satisfies TextStyle,
  small: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
  } satisfies TextStyle,
  label: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 17,
  } satisfies TextStyle,
};
