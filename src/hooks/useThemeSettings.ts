'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ComputedTheme,
  LayoutMode,
  SatelliteId,
  StandbyMode,
  ThemeSettings,
} from '@/types/landlord';

export const ACCENT_SWATCHES = [
  '#38BDF8', // Aurora Cyan
  '#8B5CF6', // Neon Violet
  '#10B981', // Emerald Pulse
  '#F43F5E', // Crimson Rose
  '#F59E0B', // Solar Amber
  '#EC4899', // Magenta Glow
];

export const EYE_COLOR_SWATCHES = [
  '#FFFFFF', // Pure White (Default)
  '#38BDF8', // Ice Cyan
  '#34D399', // Mint Glow
  '#A78BFA', // Soft Violet
  '#FBBF24', // Golden Spark
  '#FB7185', // Coral Pink
];

const STORAGE_KEY = 'landlord-theme-settings-v110';

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  layoutMode: 'attached',
  standbyMode: 'telemetry',
  backgroundColor: '#050507',
  accentColor: '#38BDF8',
  eyeColor: '#FFFFFF',
  ambientAura: true,
  satellites: {
    wifi: true,
    prayer: true,
    audio: false,
    battery: false,
  },
  prayerEnabled: true,
  prayerCity: 'Pontianak',
};

function getAuroraSecondary(accentHex: string): string {
  const upper = accentHex.toUpperCase();
  if (upper === '#38BDF8') return '#8B5CF6';
  if (upper === '#8B5CF6') return '#38BDF8';
  if (upper === '#10B981') return '#38BDF8';
  if (upper === '#F43F5E') return '#8B5CF6';
  if (upper === '#F59E0B') return '#F43F5E';
  if (upper === '#EC4899') return '#8B5CF6';
  return '#8B5CF6';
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
            backgroundColor: '#050507',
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

  const setLayoutMode = useCallback((layoutMode: LayoutMode) => {
    setSettings((prev) => ({ ...prev, layoutMode }));
  }, []);

  const setStandbyMode = useCallback((standbyMode: StandbyMode) => {
    setSettings((prev) => ({ ...prev, standbyMode }));
  }, []);

  const setAccentColor = useCallback((accentColor: string) => {
    setSettings((prev) => ({ ...prev, accentColor }));
  }, []);

  const setEyeColor = useCallback((eyeColor: string) => {
    setSettings((prev) => ({ ...prev, eyeColor }));
  }, []);

  const setAmbientAura = useCallback((ambientAura: boolean) => {
    setSettings((prev) => ({ ...prev, ambientAura }));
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

  const resetTheme = useCallback(() => {
    setSettings(DEFAULT_THEME_SETTINGS);
  }, []);

  const computed: ComputedTheme = useMemo(() => {
    const isFloating = settings.layoutMode === 'floating';
    const background = '#050507';
    const borderColor = isFloating
      ? 'rgba(255, 255, 255, 0.10)'
      : 'rgba(255, 255, 255, 0.08)';
    const auraSecondary = getAuroraSecondary(settings.accentColor);

    const notchShadow = isFloating
      ? '0 14px 36px -8px rgba(0, 0, 0, 0.78), 0 4px 12px rgba(0, 0, 0, 0.55)'
      : '0 12px 32px -10px rgba(0, 0, 0, 0.72)';

    return {
      isFloating,
      ambientAura: settings.ambientAura,
      background,
      borderColor,
      accent: settings.accentColor,
      eyeColor: settings.eyeColor,
      auraSecondary,
      notchStyle: {
        backgroundColor: background,
        boxShadow: notchShadow,
      },
    };
  }, [settings]);

  return {
    settings,
    computed,
    setLayoutMode,
    setStandbyMode,
    setAccentColor,
    setEyeColor,
    setAmbientAura,
    setSatelliteEnabled,
    setPrayerEnabled,
    setPrayerCity,
    resetTheme,
  };
}
