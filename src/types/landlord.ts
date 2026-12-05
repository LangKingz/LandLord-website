import type { CSSProperties } from 'react';

export type SectionTabId = 'quick' | 'media' | 'utilities' | 'settings';

export type LayoutMode = 'attached' | 'floating';

export type StandbyMode = 'telemetry' | 'chibi';

export type SatelliteId = 'wifi' | 'prayer' | 'audio' | 'battery';

export type EasterEggMode = 'none' | 'shades' | 'aurora-fire';

export type LyricsMode = 'synced' | 'plain' | 'none';

export interface LyricLine {
  time: number;
  text: string;
}

export type SyncedLyricLine = LyricLine;

export interface CursorTrackingPayload {
  windowX: number;
  windowY: number;
  cursorX: number;
  cursorY: number;
}

export interface QuickTogglesState {
  wifi: boolean;
  bluetooth: boolean;
  focusMode: boolean;
}

export interface ThemeSettings {
  layoutMode: LayoutMode;
  standbyMode: StandbyMode;
  backgroundColor: string;
  accentColor: string;
  eyeColor: string;
  ambientAura: boolean;
  satellites: Record<SatelliteId, boolean>;
  prayerEnabled: boolean;
  prayerCity: string;
}

export interface ComputedTheme {
  isFloating: boolean;
  ambientAura: boolean;
  background: string;
  borderColor: string;
  accent: string;
  eyeColor: string;
  auraSecondary: string;
  notchStyle: CSSProperties;
}

export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  sourceApp: string;
  duration: number;
  albumArt: string;
  auroraFrom: string;
  auroraTo: string;
  syncedLines: LyricLine[];
}

export interface AgendaItem {
  id: string;
  title: string;
  time: string;
  completed: boolean;
}

export interface NextAgendaInfo {
  title: string;
  countdownLabel: string;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TelemetryData {
  batteryPercent: number;
  isCharging: boolean;
  networkName: string;
  wifiConnected: boolean;
  pingMs: number;
}

export interface WifiConnectedToast {
  ssid: string;
}

export interface WindowsNotificationPayload {
  id?: string;
  appName: string;
  title: string;
  body: string;
}

export type PrayerTimeName = 'Subuh' | 'Dzuhur' | 'Ashar' | 'Maghrib' | 'Isya';

export interface PrayerTimingItem {
  name: PrayerTimeName;
  time: string;
}

export interface NextPrayerInfo {
  name: PrayerTimeName;
  time: string;
  countdownLabel: string;
}

export interface SystemStatsData {
  cpuUsage: number;
  ramUsage: number;
  ramUsedGb: number;
  ramTotalGb: number;
  cpuTemp: number;
  netDownMbps: number;
  netUpMbps: number;
}

export interface LatestReleaseInfo {
  version: string;
  tagName: string;
  downloadUrl: string;
  releasePageUrl: string;
  fileSizeLabel: string;
  assetName: string | null;
  isLoading: boolean;
  fromApi: boolean;
}

export const GITHUB_RELEASE_API_URL =
  'https://api.github.com/repos/LangKingz/LandLord-website/releases/latest';

export const GITHUB_RELEASE_FALLBACK_URL =
  'https://github.com/LangKingz/LandLord-website/releases/latest';

export const DOWNLOAD_CONFIG = {
  appName: 'Landlord',
  version: 'v1.1.0',
  fileSize: '~119 MB',
  osRequirement: 'Windows 10 / 11 (64-bit)',
  downloadUrl: GITHUB_RELEASE_FALLBACK_URL,
};
