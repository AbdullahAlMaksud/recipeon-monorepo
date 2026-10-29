/**
 * Design tokens. Patil botanical green palette: fresh mint/sage accents,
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

/** Diverse Bangla fonts loaded in the root layout; Android needs one family per weight. */
const fonts: {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
  anekRegular: string;
  anekMedium: string;
  anekSemiBold: string;
  anekBold: string;
  balooRegular: string;
  balooMedium: string;
  balooSemiBold: string;
  balooBold: string;
  serifRegular: string;
  serifMedium: string;
  serifSemiBold: string;
  serifBold: string;
  galada: string;
  minaRegular: string;
  minaBold: string;
} = {
  // Hind Siliguri (Primary Clean Sans)
  regular: 'HindSiliguri_400Regular',
  medium: 'HindSiliguri_500Medium',
  semibold: 'HindSiliguri_600SemiBold',
  bold: 'HindSiliguri_700Bold',

  // Anek Bangla (Modern Sans)
  anekRegular: 'AnekBangla_400Regular',
  anekMedium: 'AnekBangla_500Medium',
  anekSemiBold: 'AnekBangla_600SemiBold',
  anekBold: 'AnekBangla_700Bold',

  // Baloo Da 2 (Soft Rounded Sans)
  balooRegular: 'BalooDa2_400Regular',
  balooMedium: 'BalooDa2_500Medium',
  balooSemiBold: 'BalooDa2_600SemiBold',
  balooBold: 'BalooDa2_700Bold',

  // Noto Serif Bengali (Literary Serif)
  serifRegular: 'NotoSerifBengali_400Regular',
  serifMedium: 'NotoSerifBengali_500Medium',
  serifSemiBold: 'NotoSerifBengali_600SemiBold',
  serifBold: 'NotoSerifBengali_700Bold',

  // Galada (Calligraphic Display)
  galada: 'Galada_400Regular',

  // Mina (Geometric Headline)
  minaRegular: 'Mina_400Regular',
  minaBold: 'Mina_700Bold',
};

const base = { spacing, radius, fonts } as const;

export const lightTheme = {
  ...base,
  isDark: false,
  colors: {
    background: '#F8FAF8',
    surface: '#FFFFFF',
    surfaceMuted: '#EFF5F0',
    border: '#E3EBE4',
    borderSubtle: '#DCE8DE',

    text: '#142617',
    textMuted: '#667B6A',
    textSubtle: '#8A9E8E',

    primary: '#2E7D32',
    onPrimary: '#FFFFFF',
    primarySoft: '#E8F5E9',

    success: '#2E7D32',
    successSoft: '#E8F5E9',

    danger: '#D32F2F',
    dangerSoft: '#FFEBEE',

    overlay: 'rgba(20, 38, 23, 0.45)',
    shadow: '#000000',
    placeholder: '#9CA3AF',
    tabInactive: '#9CA3AF',

    splashHalo: 'rgba(46, 125, 50, 0.15)',
    splashShadow: 'rgba(20, 38, 23, 0.12)',
    steamWisp: 'rgba(160, 185, 172, 0.65)',

    heroBackground: '#E8F1DC',
    heroTitle: '#153C1B',
    heroSubtitle: '#47664B',
    heroSprout: '#7FA786',
    heroBorder: '#DAE7CC',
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
    borderSubtle: '#2C3E31',

    text: '#F1F8F2',
    textMuted: '#9AB39E',
    textSubtle: '#6B8370',

    primary: '#4CAF50',
    onPrimary: '#0E2211',
    primarySoft: '#1D3B23',

    success: '#66BB6A',
    successSoft: '#1B3821',

    danger: '#EF5350',
    dangerSoft: '#3E1D1D',

    overlay: 'rgba(0, 0, 0, 0.65)',
    shadow: '#000000',
    placeholder: '#6B8370',
    tabInactive: '#6B8370',

    splashHalo: 'rgba(78, 139, 117, 0.35)',
    splashShadow: 'rgba(0, 0, 0, 0.55)',
    steamWisp: 'rgba(194, 219, 208, 0.55)',

    heroBackground: '#18261B',
    heroTitle: '#E6F5E8',
    heroSubtitle: '#98B69C',
    heroSprout: '#6B9E73',
    heroBorder: '#253B2B',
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
