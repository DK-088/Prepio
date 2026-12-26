import { create } from 'zustand';
import {
  COLOR_PALETTE_IDS,
  type ColorPaletteId,
  type ResolvedThemeMode,
  type ThemePreference,
} from '@preppilot/shared-types';

const MODE_STORAGE_KEY = 'pp-theme-preference';
const PALETTE_STORAGE_KEY = 'pp-color-palette';

function readStoredPreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(MODE_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function readStoredPalette(): ColorPaletteId {
  try {
    const raw = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (raw && (COLOR_PALETTE_IDS as readonly string[]).includes(raw)) {
      return raw as ColorPaletteId;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'forest-green';
}

function getSystemMode(): ResolvedThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveThemeMode(preference: ThemePreference): ResolvedThemeMode {
  return preference === 'system' ? getSystemMode() : preference;
}

function applyDocumentTheme(mode: ResolvedThemeMode, palette: ColorPaletteId) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.setAttribute('data-palette', palette);
  }
}

interface ThemeStoreState {
  preference: ThemePreference;
  resolvedMode: ResolvedThemeMode;
  colorPalette: ColorPaletteId;
  setPreference: (preference: ThemePreference) => void;
  setColorPalette: (palette: ColorPaletteId) => void;
  toggleMode: () => void;
  syncSystemMode: () => void;
}

const initialPreference = readStoredPreference();
const initialResolved = resolveThemeMode(initialPreference);
const initialPalette = readStoredPalette();
applyDocumentTheme(initialResolved, initialPalette);

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  preference: initialPreference,
  resolvedMode: initialResolved,
  colorPalette: initialPalette,
  setPreference: (preference) => {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, preference);
    } catch {
      // Ignore storage access errors
    }
    const resolvedMode = resolveThemeMode(preference);
    applyDocumentTheme(resolvedMode, get().colorPalette);
    set({ preference, resolvedMode });
  },
  setColorPalette: (colorPalette) => {
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, colorPalette);
    } catch {
      // Ignore storage access errors
    }
    applyDocumentTheme(get().resolvedMode, colorPalette);
    set({ colorPalette });
  },
  toggleMode: () => {
    const next: ThemePreference = get().resolvedMode === 'dark' ? 'light' : 'dark';
    get().setPreference(next);
  },
  syncSystemMode: () => {
    if (get().preference === 'system') {
      const resolvedMode = getSystemMode();
      applyDocumentTheme(resolvedMode, get().colorPalette);
      set({ resolvedMode });
    }
  },
}));
