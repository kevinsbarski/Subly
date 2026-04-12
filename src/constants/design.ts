// src/constants/design.ts — ALL visual tokens for Nebula theme

export const colors = {
  // Nebula background
  background: '#08060f',

  // Floating orb colors (for animated background)
  orbPurple: '#6d28d9',
  orbPink: '#ec4899',
  orbBlue: '#0ea5e9',

  // Accent colors
  primary: '#c084fc',      // purple
  secondary: '#38bdf8',    // sky blue
  tertiary: '#f472b6',     // pink

  // Glass card backgrounds
  glassBg: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.12)',
  glassBgHeavy: 'rgba(255,255,255,0.12)',

  // Text
  textPrimary: 'rgba(255,255,255,0.85)',    // bright but not pure white
  textSecondary: 'rgba(255,255,255,0.6)',   // medium
  textMuted: 'rgba(255,255,255,0.3)',       // dim
  textTarget: '#c084fc',                     // purple accent for target-language translations
  textLabel: 'rgba(192,132,252,0.5)',       // muted purple for section headers/flags

  // Status colors
  statusNew: '#f472b6',       // pink
  statusLearning: '#38bdf8',  // blue
  statusMastered: '#4ade80',  // green

  // Primary subtle
  primaryBgSubtle: 'rgba(192,132,252,0.1)',

  // Semantic
  error: '#f87171',
  success: '#4ade80',
  errorBgSubtle: 'rgba(248,113,113,0.15)',
  successBgSubtle: 'rgba(74,222,128,0.15)',

  // Borders
  border: 'rgba(255,255,255,0.12)',
  separator: 'rgba(255,255,255,0.06)',

  // Button backgrounds
  buttonPrimary: '#c084fc',
  buttonSecondaryBorder: 'rgba(192,132,252,0.4)',

  // Scan circle
  sparkRingBorder: 'rgba(192,132,252,0.12)',
  innerCircleBg: 'rgba(8,6,15,0.9)',

  // Common
  white: '#ffffff',

  // Toast
  toastBg: 'rgba(20,18,30,0.92)',

  // Tab bar
  tabBarBg: 'rgba(8,6,15,0.95)',
  tabBarBorder: 'rgba(255,255,255,0.08)',
  tabBarActive: '#c084fc',
  tabBarInactive: 'rgba(248,250,252,0.4)',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  xs2: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 100,
  sheet: 24,
} as const;

export const shadows = {
  card: '0 4 16 0 rgba(0,0,0,0.3)',
  cardHeavy: '0 8 24 0 rgba(0,0,0,0.4)',
  sheet: '0 -4 20 0 rgba(0,0,0,0.4)',
  button: '0 2 8 0 rgba(192,132,252,0.25)',
  glow: '0 0 20 0 rgba(192,132,252,0.15)',
} as const;

export const fonts = {
  body: 'Exo2',
  target: 'NotoSansHebrew', // default target font, overridden by context at runtime
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
  hero: 36,
} as const;
