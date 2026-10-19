/**
 * Design tokens. FreshBite botanical green palette: fresh mint/sage accents,
 * emerald-forest primary, crisp white surfaces, with matching dark mode.
 */

const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  huge: 48,
} as const;

const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Hind Siliguri is loaded in the root layout; Android needs one family per weight. */
const fonts = {
  regular: 'HindSiliguri_400Regular',
  medium: 'HindSiliguri_500Medium',
  semibold: 'HindSiliguri_600SemiBold',
  bold: 'HindSiliguri_700Bold',
} as const;

const base = { spacing, radius, fonts } as const;

export const lightTheme = {
  ...base,
  isDark: false,
  colors: {
    background: '#F8FAF8',
    surface: '#FFFFFF',
    surfaceMuted: '#EFF5F0',
    border: '#E3EBE4',

    text: '#142617',
    textMuted: '#667B6A',

    primary: '#2E7D32',
    onPrimary: '#FFFFFF',
    primarySoft: '#E8F5E9',

    success: '#2E7D32',
    successSoft: '#E8F5E9',

    danger: '#D32F2F',
    dangerSoft: '#FFEBEE',

    overlay: 'rgba(20, 38, 23, 0.45)',
  },
} as const;

export const darkTheme = {
  ...base,
  isDark: true,
  colors: {
    background: '#101712',
    surface: '#1A231C',
    surfaceMuted: '#222F26',
    border: '#2C3E31',

    text: '#F1F8F2',
    textMuted: '#9AB39E',

    primary: '#4CAF50',
    onPrimary: '#0E2211',
    primarySoft: '#1D3B23',

    success: '#66BB6A',
    successSoft: '#1B3821',

    danger: '#EF5350',
    dangerSoft: '#3E1D1D',

    overlay: 'rgba(0, 0, 0, 0.65)',
  },
} as const;

export const appThemes = {
  light: lightTheme,
  dark: darkTheme,
};

export const breakpoints = {
  xs: 0,
  sm: 380,
  md: 600,
  lg: 900,
} as const;

export type AppThemes = typeof appThemes;
export type AppBreakpoints = typeof breakpoints;
