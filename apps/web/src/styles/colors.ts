import type { ColorPaletteId, ResolvedThemeMode } from '@preppilot/shared-types';

/**
 * PrepPilot — Single Master Color File
 *
 * ALL raw hex and rgba color values used anywhere in the frontend MUST live here.
 * Feature components, pages, and third-party widgets consume either CSS custom
 * properties (`var(--pp-*)`) injected by `theme.ts` or helper exports from this file.
 */

export type PaletteGroup = 'default' | 'recommended' | 'more';

export interface PaletteDefinition {
  id: ColorPaletteId;
  name: string;
  description: string;
  group: PaletteGroup;
  recommended?: boolean;
  /** Light core tokens supplied by design spec */
  light: {
    sidebarBg: string;
    sidebarHover: string;
    primary: string;
    accent: string;
    canvas: string;
    surface: string;
    textPrimary: string;
    textSecondary: string;
  };
  /** Harmonious paired dark-mode base surfaces */
  dark: {
    canvas: string;
    surface: string;
    sidebarBg: string;
    sidebarHover: string;
    primary: string;
    accent: string;
  };
}

export const PALETTE_DEFINITIONS: readonly PaletteDefinition[] = [
  {
    id: 'forest-green',
    name: 'Forest Green',
    description: 'Calm botanical workspace (Default)',
    group: 'default',
    light: {
      sidebarBg: '#3E5935',
      sidebarHover: '#4A6740',
      primary: '#2D9E61',
      accent: '#F5D67D',
      canvas: '#F3F5F2',
      surface: '#FFFFFF',
      textPrimary: '#1E2820',
      textSecondary: '#59665B',
    },
    dark: {
      canvas: '#101712',
      surface: '#17211A',
      sidebarBg: '#18241B',
      sidebarHover: '#213025',
      primary: '#43B877',
      accent: '#F5D67D',
    },
  },
  // --- Primary SaaS Palettes (5) ---
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    description: 'Professional SaaS',
    group: 'recommended',
    recommended: true,
    light: {
      sidebarBg: '#243B53',
      sidebarHover: '#334E68',
      primary: '#3B82F6',
      accent: '#06B6D4',
      canvas: '#F1F5F9',
      surface: '#FFFFFF',
      textPrimary: '#172B4D',
      textSecondary: '#64748B',
    },
    dark: {
      canvas: '#0B1220',
      surface: '#111B2E',
      sidebarBg: '#132238',
      sidebarHover: '#1D324E',
      primary: '#60A5FA',
      accent: '#22D3EE',
    },
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    description: 'Modern AI Platform',
    group: 'recommended',
    recommended: true,
    light: {
      sidebarBg: '#39245F',
      sidebarHover: '#51358B',
      primary: '#805AD5',
      accent: '#A78BFA',
      canvas: '#F5F3FF',
      surface: '#FFFFFF',
      textPrimary: '#24153F',
      textSecondary: '#71658A',
    },
    dark: {
      canvas: '#100C1A',
      surface: '#181228',
      sidebarBg: '#1E1533',
      sidebarHover: '#2D1F4D',
      primary: '#9F7AEA',
      accent: '#C4B5FD',
    },
  },
  {
    id: 'ocean-teal',
    name: 'Ocean Teal',
    description: 'Clean & Premium',
    group: 'recommended',
    light: {
      sidebarBg: '#164E63',
      sidebarHover: '#155E75',
      primary: '#0D9488',
      accent: '#2DD4BF',
      canvas: '#F0FDFA',
      surface: '#FFFFFF',
      textPrimary: '#134E4A',
      textSecondary: '#647C80',
    },
    dark: {
      canvas: '#081518',
      surface: '#0E2024',
      sidebarBg: '#0F2A31',
      sidebarHover: '#163B45',
      primary: '#14B8A6',
      accent: '#5EEAD4',
    },
  },
  {
    id: 'slate-blue',
    name: 'Slate Blue',
    description: 'Minimal & Elegant',
    group: 'recommended',
    light: {
      sidebarBg: '#263449',
      sidebarHover: '#3B506B',
      primary: '#647FA3',
      accent: '#8BA6C9',
      canvas: '#F1F5F9',
      surface: '#FFFFFF',
      textPrimary: '#1E293B',
      textSecondary: '#64748B',
    },
    dark: {
      canvas: '#0D131C',
      surface: '#141D2B',
      sidebarBg: '#182334',
      sidebarHover: '#243349',
      primary: '#7FA0CC',
      accent: '#A9C3E3',
    },
  },
  {
    id: 'burgundy-rose',
    name: 'Burgundy Rose',
    description: 'Distinctive & Premium',
    group: 'recommended',
    light: {
      sidebarBg: '#4A233A',
      sidebarHover: '#713A58',
      primary: '#A34D78',
      accent: '#D48BAA',
      canvas: '#FAF3F6',
      surface: '#FFFFFF',
      textPrimary: '#351827',
      textSecondary: '#806A76',
    },
    dark: {
      canvas: '#160D12',
      surface: '#21131B',
      sidebarBg: '#291522',
      sidebarHover: '#3C1F31',
      primary: '#C76D9A',
      accent: '#E4A8C2',
    },
  },
  // --- Additional Palettes (7) ---
  {
    id: 'indigo-electric',
    name: 'Indigo & Electric Blue',
    description: 'Crisp high-energy focus',
    group: 'more',
    light: {
      sidebarBg: '#252B55',
      sidebarHover: '#373F8F',
      primary: '#4F46E5',
      accent: '#818CF8',
      canvas: '#EEF2FF',
      surface: '#FFFFFF',
      textPrimary: '#171B3B',
      textSecondary: '#64748B',
    },
    dark: {
      canvas: '#0C0E1D',
      surface: '#13172E',
      sidebarBg: '#181C3A',
      sidebarHover: '#232954',
      primary: '#6366F1',
      accent: '#A5B4FC',
    },
  },
  {
    id: 'charcoal-lime',
    name: 'Charcoal & Lime',
    description: 'Sharp developer contrast',
    group: 'more',
    light: {
      sidebarBg: '#202522',
      sidebarHover: '#303B34',
      primary: '#84CC16',
      accent: '#A3E635',
      canvas: '#F4F7F0',
      surface: '#FFFFFF',
      textPrimary: '#151B17',
      textSecondary: '#68736B',
    },
    dark: {
      canvas: '#0D100E',
      surface: '#141916',
      sidebarBg: '#19201B',
      sidebarHover: '#242E27',
      primary: '#A3E635',
      accent: '#BEF264',
    },
  },
  {
    id: 'deep-navy-orange',
    name: 'Deep Navy & Orange',
    description: 'Bold energetic contrast',
    group: 'more',
    light: {
      sidebarBg: '#172554',
      sidebarHover: '#1E3A5F',
      primary: '#F97316',
      accent: '#FB923C',
      canvas: '#F1F5F9',
      surface: '#FFFFFF',
      textPrimary: '#0F172A',
      textSecondary: '#64748B',
    },
    dark: {
      canvas: '#090F20',
      surface: '#101830',
      sidebarBg: '#121D3D',
      sidebarHover: '#1B2B54',
      primary: '#FB923C',
      accent: '#FDBA74',
    },
  },
  {
    id: 'graphite-cyan',
    name: 'Graphite & Cyan',
    description: 'Clean technical precision',
    group: 'more',
    light: {
      sidebarBg: '#202A35',
      sidebarHover: '#344454',
      primary: '#0891B2',
      accent: '#22D3EE',
      canvas: '#ECFEFF',
      surface: '#FFFFFF',
      textPrimary: '#17212B',
      textSecondary: '#64748B',
    },
    dark: {
      canvas: '#0C1217',
      surface: '#131C24',
      sidebarBg: '#17222D',
      sidebarHover: '#213140',
      primary: '#22D3EE',
      accent: '#67E8F9',
    },
  },
  {
    id: 'coffee-gold',
    name: 'Coffee & Gold',
    description: 'Warm espresso studio',
    group: 'more',
    light: {
      sidebarBg: '#382B25',
      sidebarHover: '#594337',
      primary: '#B58A45',
      accent: '#D6B36A',
      canvas: '#FAF7F2',
      surface: '#FFFFFF',
      textPrimary: '#29201C',
      textSecondary: '#796E63',
    },
    dark: {
      canvas: '#140F0D',
      surface: '#1E1613',
      sidebarBg: '#261C17',
      sidebarHover: '#382A23',
      primary: '#D6B36A',
      accent: '#E6CA8B',
    },
  },
  {
    id: 'deep-violet-pink',
    name: 'Deep Violet & Pink',
    description: 'Expressive modern accent',
    group: 'more',
    light: {
      sidebarBg: '#302044',
      sidebarHover: '#493064',
      primary: '#9333EA',
      accent: '#EC4899',
      canvas: '#FAF5FF',
      surface: '#FFFFFF',
      textPrimary: '#21152F',
      textSecondary: '#75677E',
    },
    dark: {
      canvas: '#110B19',
      surface: '#1A1126',
      sidebarBg: '#211532',
      sidebarHover: '#31204A',
      primary: '#A855F7',
      accent: '#F472B6',
    },
  },
  {
    id: 'emerald-mint',
    name: 'Emerald & Mint',
    description: 'Fresh crisp green',
    group: 'more',
    light: {
      sidebarBg: '#064E3B',
      sidebarHover: '#086B52',
      primary: '#10B981',
      accent: '#6EE7B7',
      canvas: '#ECFDF5',
      surface: '#FFFFFF',
      textPrimary: '#052E24',
      textSecondary: '#647C70',
    },
    dark: {
      canvas: '#071511',
      surface: '#0C211B',
      sidebarBg: '#0D2921',
      sidebarHover: '#133B30',
      primary: '#34D399',
      accent: '#6EE7B7',
    },
  },
] as const;

// Semantic base tones shared consistently across palettes
const SEMANTIC = {
  light: {
    white: '#FFFFFF',
    darkInk: '#0F172A',
    danger: '#C94A42',
    successBg: '#E6F5EC',
    successText: '#1A7544',
    successBorder: '#B7E2C8',
    warningBg: '#FDF4DC',
    warningText: '#8C630A',
    warningBorder: '#EFD89B',
    dangerBg: '#FCEBE9',
    dangerText: '#A93730',
    dangerBorder: '#EFC3BE',
    infoBg: '#EAF1F5',
    infoText: '#355A73',
    infoBorder: '#C1D6E3',
    gold: '#D4A231',
    goldBg: '#FDF4DC',
    codeText: '#E8F0EA',
    sidebarText: '#F4F7F3',
    sidebarTextMuted: '#C7D2CC',
  },
  dark: {
    white: '#EDF2F0',
    darkInk: '#0B1210',
    danger: '#E0665C',
    successBg: 'rgba(67, 184, 119, 0.16)',
    successText: '#74DB9F',
    successBorder: 'rgba(116, 219, 159, 0.35)',
    warningBg: 'rgba(242, 207, 115, 0.16)',
    warningText: '#F5D67D',
    warningBorder: 'rgba(245, 214, 125, 0.35)',
    dangerBg: 'rgba(224, 102, 92, 0.18)',
    dangerText: '#F29B94',
    dangerBorder: 'rgba(242, 155, 148, 0.35)',
    infoBg: 'rgba(110, 168, 204, 0.16)',
    infoText: '#9ECAE6',
    infoBorder: 'rgba(158, 202, 230, 0.35)',
    gold: '#F2CF73',
    goldBg: 'rgba(242, 207, 115, 0.14)',
    codeText: '#E8F0EA',
    sidebarText: '#F0F4F2',
    sidebarTextMuted: '#A8B5B0',
    textPrimary: '#EEF2F0',
    textSecondary: '#A4B2AD',
    textTertiary: '#7C8B86',
  },
} as const;

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(a: string, b: string, ratioB: number): string {
  const [r1, g1, b1] = parseHex(a);
  const [r2, g2, b2] = parseHex(b);
  return toHex(r1 + (r2 - r1) * ratioB, g1 + (g2 - g1) * ratioB, b1 + (b2 - b1) * ratioB);
}

function getContrastText(bgHex: string): string {
  const [r, g, b] = parseHex(bgHex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? SEMANTIC.light.darkInk : SEMANTIC.light.white;
}

export interface ResolvedPaletteTokens {
  sidebarBg: string;
  sidebarHover: string;
  sidebarActiveBg: string;
  sidebarActiveGradient: string;
  sidebarActiveBar: string;
  sidebarBorder: string;
  sidebarText: string;
  sidebarTextMuted: string;
  sidebarActiveText: string;
  canvas: string;
  surface: string;
  subtle: string;
  iconTint: string;
  iconKpi: string;
  skeleton: string;
  backdropAuth: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  emerald: string;
  emeraldHover: string;
  emeraldText: string;
  gold: string;
  goldBg: string;
  danger: string;
  codeBg: string;
  codeBorder: string;
  codeText: string;
  inlineCodeBg: string;
  inlineCodeText: string;
  successBg: string;
  successText: string;
  successBorder: string;
  warningBg: string;
  warningText: string;
  warningBorder: string;
  dangerBg: string;
  dangerText: string;
  dangerBorder: string;
  infoBg: string;
  infoText: string;
  infoBorder: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  chartAreaTop: string;
  chartAreaBottom: string;
  chartGrid: string;
  progressTrack: string;
  cardShadow: string;
  popoverShadow: string;
  spotlightShadow: string;
}

export function getPaletteDefinition(paletteId: ColorPaletteId): PaletteDefinition {
  return PALETTE_DEFINITIONS.find((p) => p.id === paletteId) ?? PALETTE_DEFINITIONS[0]!;
}

export function getPaletteTokens(
  paletteId: ColorPaletteId,
  mode: ResolvedThemeMode,
): ResolvedPaletteTokens {
  const def = getPaletteDefinition(paletteId);
  const isLight = mode === 'light';

  if (isLight) {
    const l = def.light;
    const sem = SEMANTIC.light;
    const border = mixHex(l.canvas, l.textPrimary, 0.08);
    const borderStrong = mixHex(l.canvas, l.textPrimary, 0.16);
    const subtle = mixHex(l.surface, l.canvas, 0.85);
    const iconTint = hexToRgba(l.primary, 0.11);
    const sidebarActiveBg = mixHex(l.sidebarBg, sem.white, 0.14);
    const sidebarBorder = mixHex(l.sidebarBg, sem.white, 0.12);
    const textTertiary = mixHex(l.textSecondary, l.surface, 0.28);
    const codeBg = mixHex(l.textPrimary, l.sidebarBg, 0.3);

    return {
      sidebarBg: l.sidebarBg,
      sidebarHover: l.sidebarHover,
      sidebarActiveBg,
      sidebarActiveGradient: `linear-gradient(90deg, ${hexToRgba(l.accent, 0.26)} 0%, ${hexToRgba(l.accent, 0.08)} 55%, ${hexToRgba(l.accent, 0)} 100%)`,
      sidebarActiveBar: l.accent,
      sidebarBorder,
      sidebarText: sem.sidebarText,
      sidebarTextMuted: mixHex(l.sidebarBg, sem.white, 0.68),
      sidebarActiveText: l.accent,
      canvas: l.canvas,
      surface: l.surface,
      subtle,
      iconTint,
      iconKpi: l.sidebarBg,
      skeleton: mixHex(l.canvas, l.textPrimary, 0.06),
      backdropAuth: mixHex(l.sidebarBg, l.canvas, 0.48),
      border,
      borderStrong,
      textPrimary: l.textPrimary,
      textSecondary: l.textSecondary,
      textTertiary,
      emerald: l.primary,
      emeraldHover: mixHex(l.primary, l.textPrimary, 0.16),
      emeraldText: getContrastText(l.primary),
      gold: sem.gold,
      goldBg: sem.goldBg,
      danger: sem.danger,
      codeBg,
      codeBorder: mixHex(codeBg, sem.white, 0.12),
      codeText: sem.codeText,
      inlineCodeBg: hexToRgba(l.primary, 0.1),
      inlineCodeText: l.textPrimary,
      successBg: sem.successBg,
      successText: sem.successText,
      successBorder: sem.successBorder,
      warningBg: sem.warningBg,
      warningText: sem.warningText,
      warningBorder: sem.warningBorder,
      dangerBg: sem.dangerBg,
      dangerText: sem.dangerText,
      dangerBorder: sem.dangerBorder,
      infoBg: sem.infoBg,
      infoText: sem.infoText,
      infoBorder: sem.infoBorder,
      chart1: l.primary,
      chart2: l.sidebarBg,
      chart3: l.accent,
      chart4: sem.danger,
      chart5: l.textSecondary,
      chartAreaTop: hexToRgba(l.primary, 0.28),
      chartAreaBottom: hexToRgba(l.primary, 0.02),
      chartGrid: mixHex(l.canvas, l.textPrimary, 0.07),
      progressTrack: mixHex(l.canvas, l.textPrimary, 0.09),
      cardShadow: `0 2px 10px ${hexToRgba(l.textPrimary, 0.04)}`,
      popoverShadow: `0 8px 24px ${hexToRgba(l.textPrimary, 0.11)}`,
      spotlightShadow: `0 4px 16px ${hexToRgba(l.sidebarBg, 0.22)}`,
    };
  }

  // Dark Mode
  const d = def.dark;
  const sem = SEMANTIC.dark;
  const border = mixHex(d.surface, sem.white, 0.1);
  const borderStrong = mixHex(d.surface, sem.white, 0.18);
  const subtle = mixHex(d.surface, sem.white, 0.05);
  const sidebarActiveBg = mixHex(d.sidebarBg, sem.white, 0.1);
  const sidebarBorder = mixHex(d.sidebarBg, sem.white, 0.1);

  return {
    sidebarBg: d.sidebarBg,
    sidebarHover: d.sidebarHover,
    sidebarActiveBg,
    sidebarActiveGradient: `linear-gradient(90deg, ${hexToRgba(d.accent, 0.24)} 0%, ${hexToRgba(d.accent, 0.07)} 55%, ${hexToRgba(d.accent, 0)} 100%)`,
    sidebarActiveBar: d.accent,
    sidebarBorder,
    sidebarText: sem.sidebarText,
    sidebarTextMuted: sem.sidebarTextMuted,
    sidebarActiveText: d.accent,
    canvas: d.canvas,
    surface: d.surface,
    subtle,
    iconTint: hexToRgba(d.primary, 0.16),
    iconKpi: d.accent,
    skeleton: mixHex(d.surface, sem.white, 0.08),
    backdropAuth: d.canvas,
    border,
    borderStrong,
    textPrimary: sem.textPrimary,
    textSecondary: sem.textSecondary,
    textTertiary: sem.textTertiary,
    emerald: d.primary,
    emeraldHover: mixHex(d.primary, sem.white, 0.14),
    emeraldText: getContrastText(d.primary),
    gold: sem.gold,
    goldBg: sem.goldBg,
    danger: sem.danger,
    codeBg: mixHex(d.canvas, '#000000', 0.25),
    codeBorder: border,
    codeText: sem.codeText,
    inlineCodeBg: hexToRgba(d.primary, 0.16),
    inlineCodeText: d.accent,
    successBg: sem.successBg,
    successText: sem.successText,
    successBorder: sem.successBorder,
    warningBg: sem.warningBg,
    warningText: sem.warningText,
    warningBorder: sem.warningBorder,
    dangerBg: sem.dangerBg,
    dangerText: sem.dangerText,
    dangerBorder: sem.dangerBorder,
    infoBg: sem.infoBg,
    infoText: sem.infoText,
    infoBorder: sem.infoBorder,
    chart1: d.primary,
    chart2: d.accent,
    chart3: sem.gold,
    chart4: sem.danger,
    chart5: sem.textSecondary,
    chartAreaTop: hexToRgba(d.primary, 0.3),
    chartAreaBottom: hexToRgba(d.primary, 0.02),
    chartGrid: mixHex(d.surface, sem.white, 0.07),
    progressTrack: mixHex(d.surface, sem.white, 0.09),
    cardShadow: 'none',
    popoverShadow: '0 10px 28px rgba(0, 0, 0, 0.45)',
    spotlightShadow: '0 4px 18px rgba(0, 0, 0, 0.35)',
  };
}

export function getMonacoColors(paletteId: ColorPaletteId, mode: ResolvedThemeMode) {
  const t = getPaletteTokens(paletteId, mode);
  return {
    editorBackground: mode === 'dark' ? t.codeBg : t.surface,
    gutterBackground: t.subtle,
    lineHighlight: t.iconTint,
    foreground: t.textPrimary,
  };
}

export function getFullCalendarColors(paletteId: ColorPaletteId, mode: ResolvedThemeMode) {
  const t = getPaletteTokens(paletteId, mode);
  return {
    border: t.border,
    pageBg: t.surface,
    todayBg: t.subtle,
    neutralBg: t.subtle,
    buttonActiveBg: t.emerald,
    text: t.textPrimary,
  };
}

// Backwards-compatible default exports for initial reference
export const COLOR_PALETTE = {
  light: getPaletteTokens('forest-green', 'light'),
  dark: getPaletteTokens('forest-green', 'dark'),
} as const;

export const MONACO_COLORS = {
  light: getMonacoColors('forest-green', 'light'),
  dark: getMonacoColors('forest-green', 'dark'),
} as const;

export const FULLCALENDAR_COLORS = {
  light: getFullCalendarColors('forest-green', 'light'),
  dark: getFullCalendarColors('forest-green', 'dark'),
} as const;

export type ThemeColorTokens = ResolvedPaletteTokens;
