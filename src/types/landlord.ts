import type { CSSProperties } from 'react';

export type SectionTabId = 'media' | 'calendar' | 'focus' | 'system';

export type LayoutMode = 'attached' | 'floating';

export type ThemePresetId =
  | 'solid-black'
  | 'dark-slate'
  | 'frosted-glassy'
  | 'custom';

export type PomodoroMode =
  | 'focus'
  | 'deep'
  | 'short-break'
  | 'long-break'
  | 'custom';

export type SatelliteId = 'audio' | 'battery' | 'wifi' | 'reminder';

export type DualToneGlowId =
  | 'cyan-violet'
  | 'violet-peach'
  | 'accent-pair'
  | 'off';

export interface DualToneColors {
  left: string;
  right: string;
  haloLeft: string;
  haloRight: string;
}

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

export interface HitRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface AppUpdateInfo {
  status: 'up-to-date' | 'update-available' | 'error';
  latestVersion?: string;
  downloadUrl?: string;
  message: string;
}

export interface ThemeSettings {
  preset: ThemePresetId;
  layoutMode: LayoutMode;
  backgroundColor: string;
  accentColor: string;
  glassOpacity: number;
  glowMode: boolean;
  dualToneGlow: DualToneGlowId;
  standbyWidth: number;
  maxSatellites: 1 | 2 | 3;
  satellites: Record<SatelliteId, boolean>;
  prayerEnabled: boolean;
  prayerCity: string;
  windowsNotificationsEnabled: boolean;
  showMiniLyricsInIdle: boolean;
  defaultFocusMode: boolean;
  autoHideOnBrowse: boolean;
  autoCheckUpdates: boolean;
}

export interface ComputedTheme {
  isFloating: boolean;
  isGlass: boolean;
  isLightSurface: boolean;
  glowMode: boolean;
  dualToneColors: DualToneColors | null;
  background: string;
  borderColor: string;
  accent: string;
  notchStyle: CSSProperties;
  panelStyle: CSSProperties;
}

export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  sourceApp: string;
  duration: number;
  albumArt: string;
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


export const DOWNLOAD_CONFIG = {
  appName: "Landlord",
  version: "v1.0",
  fileSize: "119 MB",
  osRequirement: "Windows 10 / 11 (64-bit)",
  downloadUrl: "https://github.com/LangKingz/LandLord-website/releases/download/versione-news/Dragonland.Setup.1.0.0.exe",
};