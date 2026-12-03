'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ComputedTheme,
  DualToneGlowId,
  LayoutMode,
  SatelliteId,
  ThemePresetId,
  ThemeSettings,
} from '@/types/landlord';

export interface ThemePresetDefinition {
  id: ThemePresetId;
  label: string;
  previewBg: string;
  backgroundColor: string;
  isGlass: boolean;
}

export const THEME_PRESETS: ThemePresetDefinition[] = [
  {
    id: 'solid-black',
    label: 'Pure Black',
    previewBg: '#060608',
    backgroundColor: '#060608',
    isGlass: false,
  },
  {
    id: 'dark-slate',
    label: 'Matte Slate',
    previewBg: '#12151C',
    backgroundColor: '#12151C',
    isGlass: false,
  },
  {
    id: 'frosted-glassy',
    label: 'Subtle Glass',
    previewBg:
      'linear-gradient(135deg, rgba(30, 34, 46, 0.9), rgba(10, 12, 16, 0.72))',
    backgroundColor: '#0F1218',
    isGlass: true,
  },
  {
    id: 'custom',
    label: 'Custom',
    previewBg: '#18181B',
    backgroundColor: '#18181B',
    isGlass: false,
  },
];

export const ACCENT_SWATCHES = [
  '#38BDF8',
  '#10B981',
  '#A855F7',
  '#F43F5E',
  '#F59E0B',
];

const STORAGE_KEY = 'landlord-theme-settings-v2';

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  preset: 'solid-black',
  layoutMode: 'attached',
  backgroundColor: '#060608',
  accentColor: '#38BDF8',
  glassOpacity: 0.72,
  glowMode: true,
  dualToneGlow: 'cyan-violet',
  standbyWidth: 196,
  maxSatellites: 2,
  satellites: {
    audio: true,
    battery: true,
    wifi: true,
    reminder: true,
  },
  prayerEnabled: true,
  prayerCity: 'Pontianak',
  windowsNotificationsEnabled: true,
  showMiniLyricsInIdle: true,
  defaultFocusMode: false,
  autoHideOnBrowse: false,
  autoCheckUpdates: true,
};

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 6, g: 6, b: 8 };
}

function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const normalize = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * normalize(r) + 0.7152 * normalize(g) + 0.0722 * normalize(b);
}

export function useThemeSettings() {
  const [settings, setSettings] = useState<ThemeSettings>(
    DEFAULT_THEME_SETTINGS
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
          setSettings((prev) => ({
            ...prev,
            ...parsed,
            satellites: {
              ...prev.satellites,
              ...(parsed.satellites ?? {}),
            },
          }));
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings, hydrated]);

  const selectPreset = useCallback((presetId: ThemePresetId) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSettings((prev) => ({
      ...prev,
      preset: presetId,
      backgroundColor:
        presetId === 'custom' ? prev.backgroundColor : preset.backgroundColor,
    }));
  }, []);

  const setLayoutMode = useCallback((layoutMode: LayoutMode) => {
    setSettings((prev) => ({ ...prev, layoutMode }));
  }, []);

  const setBackgroundColor = useCallback((backgroundColor: string) => {
    setSettings((prev) => ({
      ...prev,
      preset: 'custom',
      backgroundColor,
    }));
  }, []);

  const setAccentColor = useCallback((accentColor: string) => {
    setSettings((prev) => ({ ...prev, accentColor }));
  }, []);

  const setGlassOpacity = useCallback((glassOpacity: number) => {
    setSettings((prev) => ({
      ...prev,
      glassOpacity: Math.min(0.95, Math.max(0.25, glassOpacity)),
    }));
  }, []);

  const setGlowMode = useCallback((glowMode: boolean) => {
    setSettings((prev) => ({ ...prev, glowMode }));
  }, []);

  const setDualToneGlow = useCallback((dualToneGlow: DualToneGlowId) => {
    setSettings((prev) => ({ ...prev, dualToneGlow }));
  }, []);

  const setStandbyWidth = useCallback((standbyWidth: number) => {
    setSettings((prev) => ({
      ...prev,
      standbyWidth: Math.min(260, Math.max(140, standbyWidth)),
    }));
  }, []);

  const setMaxSatellites = useCallback((maxSatellites: 1 | 2 | 3) => {
    setSettings((prev) => ({ ...prev, maxSatellites }));
  }, []);

  const setSatelliteEnabled = useCallback(
    (id: SatelliteId, enabled: boolean) => {
      setSettings((prev) => ({
        ...prev,
        satellites: {
          ...prev.satellites,
          [id]: enabled,
        },
      }));
    },
    []
  );

  const setPrayerEnabled = useCallback((prayerEnabled: boolean) => {
    setSettings((prev) => ({ ...prev, prayerEnabled }));
  }, []);

  const setPrayerCity = useCallback((city: string) => {
    const cleaned = city.trim() || 'Pontianak';
    setSettings((prev) => ({ ...prev, prayerCity: cleaned }));
  }, []);

  const setWindowsNotificationsEnabled = useCallback(
    (windowsNotificationsEnabled: boolean) => {
      setSettings((prev) => ({ ...prev, windowsNotificationsEnabled }));
    },
    []
  );

  const setShowMiniLyricsInIdle = useCallback(
    (showMiniLyricsInIdle: boolean) => {
      setSettings((prev) => ({ ...prev, showMiniLyricsInIdle }));
    },
    []
  );

  const setDefaultFocusMode = useCallback((defaultFocusMode: boolean) => {
    setSettings((prev) => ({ ...prev, defaultFocusMode }));
  }, []);

  const setAutoHideOnBrowse = useCallback((autoHideOnBrowse: boolean) => {
    setSettings((prev) => ({ ...prev, autoHideOnBrowse }));
  }, []);

  const setAutoCheckUpdates = useCallback((autoCheckUpdates: boolean) => {
    setSettings((prev) => ({ ...prev, autoCheckUpdates }));
  }, []);

  const resetTheme = useCallback(() => {
    setSettings(DEFAULT_THEME_SETTINGS);
  }, []);

  const computed: ComputedTheme = useMemo(() => {
    const isFloating = settings.layoutMode === 'floating';
    const isGlass = settings.preset === 'frosted-glassy';
    const baseHex =
      settings.preset === 'solid-black'
        ? '#060608'
        : settings.preset === 'dark-slate'
          ? '#12151C'
          : settings.preset === 'frosted-glassy'
            ? '#0F1218'
            : settings.backgroundColor;

    const { r, g, b } = hexToRgb(baseHex);
    const background = isGlass
      ? `rgba(${r}, ${g}, ${b}, ${settings.glassOpacity})`
      : baseHex;

    const isLightSurface = !isGlass && getRelativeLuminance(baseHex) > 0.55;
    const borderColor = isLightSurface
      ? 'rgba(15, 23, 42, 0.14)'
      : isGlass
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(255, 255, 255, 0.08)';

    const accentPairRight =
      settings.accentColor.toUpperCase() === '#38BDF8' ? '#8B5CF6' : '#38BDF8';
    const { r: ar, g: ag, b: ab } = hexToRgb(settings.accentColor);
    const accentRgba = `rgba(${ar}, ${ag}, ${ab}, 0.55)`;

    const dualToneColors =
      !settings.glowMode || settings.dualToneGlow === 'off'
        ? null
        : settings.dualToneGlow === 'violet-peach'
          ? {
              left: '#8B5CF6',
              right: '#FF8A76',
              haloLeft: 'rgba(139, 92, 246, 0.55)',
              haloRight: 'rgba(255, 138, 118, 0.55)',
            }
          : settings.dualToneGlow === 'accent-pair'
            ? {
                left: settings.accentColor,
                right: accentPairRight,
                haloLeft: accentRgba,
                haloRight:
                  accentPairRight === '#8B5CF6'
                    ? 'rgba(139, 92, 246, 0.50)'
                    : 'rgba(56, 189, 248, 0.50)',
              }
            : {
                left: '#38BDF8',
                right: '#8B5CF6',
                haloLeft: 'rgba(56, 189, 248, 0.55)',
                haloRight: 'rgba(139, 92, 246, 0.55)',
              };

    const notchShadow = isFloating
      ? '0 10px 26px -6px rgba(0, 0, 0, 0.65)'
      : 'none';
    const panelShadow = settings.glowMode
      ? `0 14px 36px -10px rgba(0, 0, 0, 0.68), 0 0 10px -2px ${settings.accentColor}48`
      : '0 14px 36px -10px rgba(0, 0, 0, 0.65)';

    return {
      isFloating,
      isGlass,
      isLightSurface,
      glowMode: settings.glowMode,
      dualToneColors,
      background,
      borderColor,
      accent: settings.accentColor,
      notchStyle: {
        backgroundColor: background,
        border: `1px solid ${borderColor}`,
        boxShadow: notchShadow,
      },
      panelStyle: {
        backgroundColor: background,
        border: `1px solid ${borderColor}`,
        boxShadow: panelShadow,
      },
    };
  }, [settings]);

  return {
    settings,
    computed,
    selectPreset,
    setLayoutMode,
    setBackgroundColor,
    setAccentColor,
    setGlassOpacity,
    setGlowMode,
    setDualToneGlow,
    setStandbyWidth,
    setMaxSatellites,
    setSatelliteEnabled,
    setPrayerEnabled,
    setPrayerCity,
    setWindowsNotificationsEnabled,
    setShowMiniLyricsInIdle,
    setDefaultFocusMode,
    setAutoHideOnBrowse,
    setAutoCheckUpdates,
    resetTheme,
  };
}
