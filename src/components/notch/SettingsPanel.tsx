'use client';

import React, { CSSProperties, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crosshair,
  Download,
  Power,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { ACCENT_SWATCHES, THEME_PRESETS } from '@/hooks/useThemeSettings';
import type {
  AppUpdateInfo,
  DualToneGlowId,
  LayoutMode,
  SatelliteId,
  ThemePresetId,
  ThemeSettings,
} from '@/types/landlord';

interface SettingsPanelProps {
  panelRef: React.RefObject<HTMLDivElement | null>;
  settings: ThemeSettings;
  accentColor: string;
  isGlass: boolean;
  isLightSurface: boolean;
  panelStyle: CSSProperties;
  appVersion: string;
  updateInfo: AppUpdateInfo | null;
  isCheckingUpdate: boolean;
  onSelectPreset: (preset: ThemePresetId) => void;
  onSelectLayoutMode: (mode: LayoutMode) => void;
  onChangeBackgroundColor: (hex: string) => void;
  onChangeAccentColor: (hex: string) => void;
  onChangeGlassOpacity: (opacity: number) => void;
  onToggleGlowMode: (enabled: boolean) => void;
  onSelectDualToneGlow: (glow: DualToneGlowId) => void;
  onChangeStandbyWidth: (width: number) => void;
  onChangeMaxSatellites: (max: 1 | 2 | 3) => void;
  onToggleSatellite: (id: SatelliteId, enabled: boolean) => void;
  onTogglePrayerEnabled: (enabled: boolean) => void;
  onChangePrayerCity: (city: string) => void;
  onToggleWindowsNotifications: (enabled: boolean) => void;
  onToggleMiniLyricsInIdle: (enabled: boolean) => void;
  onToggleDefaultFocusMode: (enabled: boolean) => void;
  onToggleAutoHideOnBrowse: (enabled: boolean) => void;
  onToggleAutoCheckUpdates: (enabled: boolean) => void;
  onCheckForUpdates: () => void;
  onOpenDownloadPage: (url: string) => void;
  onResetPosition: () => void;
  onQuitApp: () => void;
  onResetTheme: () => void;
  onClose: () => void;
  onBeginPointerDrag: () => void;
  onLayoutUpdate: () => void;
  onColorPickerActiveChange: (active: boolean) => void;
}

const FlatToggle: React.FC<{
  checked: boolean;
  accentColor: string;
  glowMode: boolean;
}> = ({ checked, accentColor, glowMode }) => (
  <span
    className="w-7 h-3.5 rounded-full p-0.5 transition-all flex items-center shrink-0"
    style={{
      backgroundColor: checked ? accentColor : 'rgba(113,113,122,0.35)',
      justifyContent: checked ? 'flex-end' : 'flex-start',
      boxShadow:
        checked && glowMode ? `0 0 8px ${accentColor}88` : undefined,
    }}
  >
    <span className="w-2.5 h-2.5 rounded-full bg-white" />
  </span>
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  panelRef,
  settings,
  accentColor,
  isGlass,
  isLightSurface,
  panelStyle,
  appVersion,
  updateInfo,
  isCheckingUpdate,
  onSelectPreset,
  onSelectLayoutMode,
  onChangeBackgroundColor,
  onChangeAccentColor,
  onChangeGlassOpacity,
  onToggleGlowMode,
  onSelectDualToneGlow,
  onChangeStandbyWidth,
  onChangeMaxSatellites,
  onToggleSatellite,
  onTogglePrayerEnabled,
  onChangePrayerCity,
  onToggleWindowsNotifications,
  onToggleMiniLyricsInIdle,
  onToggleDefaultFocusMode,
  onToggleAutoHideOnBrowse,
  onToggleAutoCheckUpdates,
  onCheckForUpdates,
  onOpenDownloadPage,
  onResetPosition,
  onQuitApp,
  onResetTheme,
  onClose,
  onBeginPointerDrag,
  onLayoutUpdate,
  onColorPickerActiveChange,
}) => {
  const [cityEditingValue, setCityEditingValue] = useState<string | null>(null);
  const cityDraft = cityEditingValue ?? settings.prayerCity;

  const textPrimary = isLightSurface ? 'text-slate-900' : 'text-white';
  const textSecondary = isLightSurface ? 'text-slate-500' : 'text-zinc-500';
  const divideCls = isLightSurface ? 'divide-slate-900/10' : 'divide-white/10';
  const dividerBorderCls = isLightSurface
    ? 'border-slate-900/10'
    : 'border-white/10';
  const cardCls = isLightSurface
    ? 'bg-slate-900/5 border-slate-900/10 hover:bg-slate-900/8'
    : 'bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06]';
  const inputCls = isLightSurface
    ? 'bg-slate-900/5 border-slate-900/10 text-slate-900 placeholder:text-slate-400'
    : 'bg-white/[0.04] border-white/10 text-white placeholder:text-white/30';

  const corePresets = THEME_PRESETS.filter((p) => p.id !== 'custom');
  const standbyPct = ((settings.standbyWidth - 140) / (260 - 140)) * 100;

  const satelliteItems: Array<{ id: SatelliteId; label: string }> = [
    { id: 'audio', label: 'Audio' },
    { id: 'battery', label: 'Baterai' },
    { id: 'wifi', label: 'Wi-Fi' },
    { id: 'reminder', label: 'Agenda' },
  ];

  const dualToneOptions: Array<{
    id: DualToneGlowId;
    label: string;
    left: string;
    right: string;
  }> = [
    {
      id: 'cyan-violet',
      label: 'Cyan + Violet',
      left: '#38BDF8',
      right: '#8B5CF6',
    },
    {
      id: 'violet-peach',
      label: 'Violet + Peach',
      left: '#8B5CF6',
      right: '#FF8A76',
    },
    {
      id: 'accent-pair',
      label: 'Follow Accent',
      left: accentColor,
      right: '#38BDF8',
    },
    {
      id: 'off',
      label: 'Off / Matte',
      left: '#52525B',
      right: '#27272A',
    },
  ];

  const commitCityDraft = () => {
    if (cityEditingValue !== null) {
      onChangePrayerCity(cityEditingValue);
      setCityEditingValue(null);
    }
  };

  return (
    <motion.div
      ref={panelRef}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      onAnimationComplete={onLayoutUpdate}
      onClick={(e) => e.stopPropagation()}
      style={panelStyle}
      className={`mt-2.5 pointer-events-auto w-[min(640px,calc(100vw-24px))] overflow-visible rounded-2xl p-3.5 text-left ${
        isGlass ? 'backdrop-blur-md' : ''
      }`}
    >
      {/* Clean Landscape Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h2 className={`text-[12px] font-medium ${textPrimary}`}>
            Pengaturan
          </h2>
          <span className={`text-[10px] ${textSecondary}`}>
            Tersimpan otomatis
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Tutup pengaturan"
          aria-label="Close settings"
          className={`p-1 rounded-full transition-colors cursor-pointer ${
            isLightSurface
              ? 'text-slate-500 hover:text-slate-900'
              : 'text-zinc-500 hover:text-white'
          }`}
        >
          <X strokeWidth={1.75} className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3-Column Landscape Grid (No Scrollbar on desktop) */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 max-sm:divide-y sm:divide-x max-sm:max-h-[70vh] max-sm:overflow-y-auto ${divideCls}`}
      >
        {/* KOLOM 1: Gaya, Standby & Satellite Pills */}
        <div className="sm:pr-3.5 max-sm:pb-3 space-y-2">
          <h3
            className={`text-[9.5px] font-medium uppercase tracking-wider ${textSecondary}`}
          >
            Gaya & Posisi
          </h3>

          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'attached', label: 'Attached' },
                { id: 'floating', label: 'Floating' },
              ] as const
            ).map((opt) => {
              const active = settings.layoutMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectLayoutMode(opt.id)}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all cursor-pointer ${cardCls}`}
                  style={
                    active
                      ? {
                          borderColor: accentColor,
                          boxShadow: settings.glowMode
                            ? `0 0 10px ${accentColor}33`
                            : undefined,
                        }
                      : undefined
                  }
                >
                  <div className="w-9 h-4 rounded bg-black/40 border border-white/10 flex justify-center items-start overflow-hidden">
                    {opt.id === 'attached' ? (
                      <span
                        className="w-5 h-2 rounded-b-sm"
                        style={{
                          backgroundColor: active ? accentColor : '#E4E4E7',
                        }}
                      />
                    ) : (
                      <span
                        className="w-5 h-1.5 rounded-full mt-1"
                        style={{
                          backgroundColor: active ? accentColor : '#E4E4E7',
                        }}
                      />
                    )}
                  </div>
                  <span className={`text-[10px] font-medium ${textPrimary}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Standby Spacing Slider (140px - 260px) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className={`text-[10px] ${textPrimary}`}>
                Standby Spacing
              </span>
              <span className={`text-[9.5px] tabular-nums ${textSecondary}`}>
                {settings.standbyWidth}px
              </span>
            </div>
            <input
              type="range"
              min={140}
              max={260}
              step={4}
              value={settings.standbyWidth}
              onPointerDown={onBeginPointerDrag}
              onChange={(e) => onChangeStandbyWidth(Number(e.target.value))}
              aria-label="Standby Spacing"
              className="landlord-slider w-full"
              style={{
                background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${standbyPct}%, rgba(113,113,122,0.3) ${standbyPct}%, rgba(113,113,122,0.3) 100%)`,
              }}
            />
            <div
              className={`flex items-center justify-between text-[8.5px] mt-0.5 ${textSecondary}`}
            >
              <span>Rapat</span>
              <span>Lebar</span>
            </div>
          </div>

          {/* Satellite Pills Config */}
          <div className={`pt-1.5 border-t space-y-1.5 ${dividerBorderCls}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[9.5px] font-medium ${textSecondary}`}>
                Satellite Pills
              </span>
              <div className="flex items-center gap-1">
                {([1, 2, 3] as const).map((cnt) => {
                  const selected = settings.maxSatellites === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onChangeMaxSatellites(cnt)}
                      className={`w-[18px] h-4 rounded text-[9px] font-medium border transition-colors cursor-pointer ${
                        selected ? textPrimary : textSecondary
                      }`}
                      style={
                        selected
                          ? {
                              borderColor: accentColor,
                              backgroundColor: `${accentColor}22`,
                            }
                          : { borderColor: 'rgba(113,113,122,0.25)' }
                      }
                    >
                      {cnt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1">
              {satelliteItems.map((sat) => {
                const enabled = settings.satellites[sat.id];
                return (
                  <button
                    key={sat.id}
                    type="button"
                    onClick={() => onToggleSatellite(sat.id, !enabled)}
                    className={`flex items-center justify-between px-1.5 py-1 rounded-md border text-[9.5px] transition-colors cursor-pointer ${
                      enabled ? textPrimary : textSecondary
                    }`}
                    style={
                      enabled
                        ? {
                            borderColor: `${accentColor}66`,
                            backgroundColor: `${accentColor}16`,
                          }
                        : { borderColor: 'rgba(113,113,122,0.2)' }
                    }
                  >
                    <span>{sat.label}</span>
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: enabled
                          ? accentColor
                          : 'rgba(113,113,122,0.45)',
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1 pt-0.5">
            <button
              type="button"
              onClick={() =>
                onToggleAutoHideOnBrowse(!settings.autoHideOnBrowse)
              }
              className="w-full flex items-center justify-between py-0.5 cursor-pointer"
            >
              <span className={`text-[10px] ${textPrimary}`}>
                Auto-Hide Browsing
              </span>
              <FlatToggle
                checked={settings.autoHideOnBrowse}
                accentColor={accentColor}
                glowMode={settings.glowMode}
              />
            </button>

            <button
              type="button"
              onClick={() =>
                onToggleMiniLyricsInIdle(!settings.showMiniLyricsInIdle)
              }
              className="w-full flex items-center justify-between py-0.5 cursor-pointer"
            >
              <span className={`text-[10px] ${textPrimary}`}>
                Mini Lyrics
              </span>
              <FlatToggle
                checked={settings.showMiniLyricsInIdle}
                accentColor={accentColor}
                glowMode={settings.glowMode}
              />
            </button>
          </div>
        </div>

        {/* KOLOM 2: Tema, Warna, Glow Mode & Jadwal Sholat */}
        <div className="sm:px-3.5 max-sm:py-3 space-y-2">
          <h3
            className={`text-[9.5px] font-medium uppercase tracking-wider ${textSecondary}`}
          >
            Tema & Fitur Opsional
          </h3>

          {/* Presets */}
          <div className="grid grid-cols-3 gap-1">
            {corePresets.map((preset) => {
              const active = settings.preset === preset.id;
              const shortTitle =
                preset.id === 'solid-black'
                  ? 'Black'
                  : preset.id === 'dark-slate'
                    ? 'Slate'
                    : 'Glass';
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`flex flex-col items-center gap-1 py-1.5 px-1 rounded-lg border transition-all cursor-pointer ${cardCls}`}
                  style={
                    active
                      ? {
                          borderColor: accentColor,
                          boxShadow: settings.glowMode
                            ? `0 0 10px ${accentColor}33`
                            : undefined,
                        }
                      : undefined
                  }
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/15"
                    style={{ background: preset.previewBg }}
                  />
                  <span className={`text-[9.5px] font-medium ${textPrimary}`}>
                    {shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {settings.preset === 'frosted-glassy' ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[9.5px] ${textSecondary}`}>Opacity</span>
                <span className={`text-[9.5px] tabular-nums ${textSecondary}`}>
                  {Math.round(settings.glassOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={25}
                max={95}
                value={Math.round(settings.glassOpacity * 100)}
                onPointerDown={onBeginPointerDrag}
                onChange={(e) =>
                  onChangeGlassOpacity(Number(e.target.value) / 100)
                }
                className="landlord-slider w-full"
                style={{
                  background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${
                    ((settings.glassOpacity * 100 - 25) / 70) * 100
                  }%, rgba(113,113,122,0.3) ${
                    ((settings.glassOpacity * 100 - 25) / 70) * 100
                  }%, rgba(113,113,122,0.3) 100%)`,
                }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <label
                htmlFor="landlord-bg-picker"
                className={`text-[10px] ${textSecondary}`}
              >
                Custom BG
              </label>
              <div className="flex items-center gap-1.5">
                <span className={`text-[9.5px] font-mono ${textSecondary}`}>
                  {settings.backgroundColor}
                </span>
                <input
                  id="landlord-bg-picker"
                  type="color"
                  value={settings.backgroundColor}
                  onClick={() => onColorPickerActiveChange(true)}
                  onFocus={() => onColorPickerActiveChange(true)}
                  onBlur={() => onColorPickerActiveChange(false)}
                  onChange={(e) => onChangeBackgroundColor(e.target.value)}
                  className="landlord-color-input w-5 h-4"
                />
              </div>
            </div>
          )}

          {/* Accent Color Swatches + Picker */}
          <div>
            <span className={`block text-[9.5px] mb-1 ${textSecondary}`}>
              Accent Color
            </span>
            <div className="flex items-center justify-between gap-1">
              {ACCENT_SWATCHES.map((swatch) => {
                const selected =
                  accentColor.toUpperCase() === swatch.toUpperCase();
                return (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => onChangeAccentColor(swatch)}
                    aria-label={`Select accent ${swatch}`}
                    className="w-4 h-4 rounded-full transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: swatch,
                      outline: selected ? `2px solid ${swatch}` : 'none',
                      outlineOffset: selected ? '2px' : '0px',
                    }}
                  />
                );
              })}

              <input
                id="landlord-accent-picker"
                type="color"
                value={accentColor}
                onClick={() => onColorPickerActiveChange(true)}
                onFocus={() => onColorPickerActiveChange(true)}
                onBlur={() => onColorPickerActiveChange(false)}
                onChange={(e) => onChangeAccentColor(e.target.value)}
                title="Custom Accent Color"
                className="landlord-color-input w-5 h-4"
              />
            </div>
          </div>

          {/* Dual-Tone Edge Glow Presets */}
          <div>
            <span className={`block text-[9.5px] mb-1 ${textSecondary}`}>
              Dual-Tone Rim Glow
            </span>
            <div className="grid grid-cols-2 gap-1">
              {dualToneOptions.map((opt) => {
                const active = settings.dualToneGlow === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectDualToneGlow(opt.id)}
                    className={`flex items-center gap-1.5 px-1.5 py-1 rounded-lg border text-left transition-all cursor-pointer ${cardCls}`}
                    style={
                      active
                        ? {
                            borderColor: accentColor,
                            boxShadow: settings.glowMode
                              ? `0 0 8px -2px ${accentColor}`
                              : undefined,
                          }
                        : undefined
                    }
                  >
                    <span className="inline-flex items-center shrink-0">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: opt.left }}
                      />
                      <span
                        className="w-2 h-2 rounded-full -ml-0.5 border border-black/30"
                        style={{ backgroundColor: opt.right }}
                      />
                    </span>
                    <span className={`text-[9px] truncate ${textPrimary}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle Glow Mode */}
          <button
            type="button"
            onClick={() => onToggleGlowMode(!settings.glowMode)}
            className="w-full flex items-center justify-between pt-0.5 cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Sparkles
                strokeWidth={1.75}
                className="w-3 h-3"
                style={{
                  color: settings.glowMode ? accentColor : undefined,
                }}
              />
              <span className={`text-[10px] ${textPrimary}`}>
                Glow Mode
              </span>
              <span className={`text-[9px] ${textSecondary}`}>
                ({settings.glowMode ? 'On' : 'Off'})
              </span>
            </div>
            <FlatToggle
              checked={settings.glowMode}
              accentColor={accentColor}
              glowMode={settings.glowMode}
            />
          </button>

          {/* Optional Feature: Jadwal Sholat & Pengingat */}
          <div className={`pt-1.5 border-t space-y-1.5 ${dividerBorderCls}`}>
            <button
              type="button"
              onClick={() => onTogglePrayerEnabled(!settings.prayerEnabled)}
              className="w-full flex items-center justify-between cursor-pointer"
            >
              <span className={`text-[10px] leading-tight ${textPrimary}`}>
                Jadwal Sholat & Pengingat
              </span>
              <FlatToggle
                checked={settings.prayerEnabled}
                accentColor={accentColor}
                glowMode={settings.glowMode}
              />
            </button>

            <div className="flex items-center gap-1.5">
              <span className={`text-[9.5px] shrink-0 ${textSecondary}`}>
                Kota
              </span>
              <input
                type="text"
                value={cityDraft}
                disabled={!settings.prayerEnabled}
                onFocus={() => setCityEditingValue(settings.prayerCity)}
                onChange={(e) => setCityEditingValue(e.target.value)}
                onBlur={commitCityDraft}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitCityDraft();
                  }
                }}
                placeholder="Pontianak"
                maxLength={32}
                className={`flex-1 min-w-0 text-[10px] px-2 py-0.5 rounded-md border outline-none disabled:opacity-40 ${inputCls}`}
              />
            </div>
          </div>
        </div>

        {/* KOLOM 3: Kontrol, App Updates & Sistem */}
        <div className="sm:pl-3.5 max-sm:pt-3 flex flex-col justify-between gap-2">
          <div className="space-y-2">
            <h3
              className={`text-[9.5px] font-medium uppercase tracking-wider ${textSecondary}`}
            >
              Kontrol & Update
            </h3>

            <button
              type="button"
              onClick={() =>
                onToggleDefaultFocusMode(!settings.defaultFocusMode)
              }
              className="w-full flex items-center justify-between py-0.5 cursor-pointer"
            >
              <span className={`text-[10px] ${textPrimary}`}>
                Focus Mode Default
              </span>
              <FlatToggle
                checked={settings.defaultFocusMode}
                accentColor={accentColor}
                glowMode={settings.glowMode}
              />
            </button>

            <button
              type="button"
              onClick={() =>
                onToggleWindowsNotifications(
                  !settings.windowsNotificationsEnabled
                )
              }
              className="w-full flex items-center justify-between py-0.5 cursor-pointer"
            >
              <span className={`text-[10px] leading-tight ${textPrimary}`}>
                Notifikasi Windows di Notch
              </span>
              <FlatToggle
                checked={settings.windowsNotificationsEnabled}
                accentColor={accentColor}
                glowMode={settings.glowMode}
              />
            </button>

            {/* App Updates Block */}
            <div className={`pt-1.5 border-t space-y-1.5 ${dividerBorderCls}`}>
              <div className="flex items-center justify-between">
                <span className={`text-[9.5px] font-medium ${textSecondary}`}>
                  App Updates
                </span>
                <span
                  className={`text-[9.5px] font-mono tabular-nums ${textPrimary}`}
                >
                  v{appVersion}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onToggleAutoCheckUpdates(!settings.autoCheckUpdates)
                }
                className="w-full flex items-center justify-between cursor-pointer"
              >
                <span className={`text-[10px] ${textPrimary}`}>
                  Auto-Check Update
                </span>
                <FlatToggle
                  checked={settings.autoCheckUpdates}
                  accentColor={accentColor}
                  glowMode={settings.glowMode}
                />
              </button>

              {updateInfo?.status === 'update-available' &&
              updateInfo.downloadUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    onOpenDownloadPage(updateInfo.downloadUrl ?? '#download')
                  }
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-medium text-white cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accentColor }}
                >
                  <Download strokeWidth={1.75} className="w-3 h-3" />
                  Unduh Update (v{updateInfo.latestVersion})
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isCheckingUpdate}
                  onClick={onCheckForUpdates}
                  className={`w-full flex items-center justify-center gap-1.5 py-1 rounded-lg border text-[10px] font-medium transition-colors cursor-pointer ${cardCls} ${textPrimary} disabled:opacity-50`}
                >
                  <RefreshCw
                    strokeWidth={1.75}
                    className={`w-3 h-3 ${isCheckingUpdate ? 'animate-spin' : ''}`}
                  />
                  {isCheckingUpdate ? 'Memeriksa...' : 'Cek Pembaruan'}
                </button>
              )}

              {updateInfo && (
                <p
                  className={`text-[9px] truncate ${
                    updateInfo.status === 'error'
                      ? 'text-rose-400'
                      : updateInfo.status === 'update-available'
                        ? ''
                        : textSecondary
                  }`}
                  style={
                    updateInfo.status === 'update-available'
                      ? { color: accentColor }
                      : undefined
                  }
                  title={updateInfo.message}
                >
                  {updateInfo.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onResetPosition}
                className={`flex items-center justify-center gap-1 py-1 rounded-lg border text-[10px] font-medium transition-colors cursor-pointer ${cardCls} ${textPrimary}`}
              >
                <Crosshair strokeWidth={1.75} className="w-3 h-3" />
                Center
              </button>

              <button
                type="button"
                onClick={onQuitApp}
                className="flex items-center justify-center gap-1 py-1 rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-[10px] font-medium transition-colors cursor-pointer"
              >
                <Power strokeWidth={1.75} className="w-3 h-3" />
                Keluar
              </button>
            </div>

            <button
              type="button"
              onClick={onResetTheme}
              className={`w-full flex items-center justify-center gap-1.5 py-1 rounded-lg border text-[10px] font-medium transition-colors cursor-pointer ${cardCls} ${textSecondary} hover:text-white`}
            >
              <RotateCcw strokeWidth={1.75} className="w-3 h-3" />
              Reset Default
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
