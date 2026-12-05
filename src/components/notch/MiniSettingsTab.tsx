'use client';

import React from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { ACCENT_SWATCHES, EYE_COLOR_SWATCHES } from '@/hooks/useThemeSettings';
import type { LayoutMode, StandbyMode, ThemeSettings } from '@/types/landlord';

interface MiniSettingsTabProps {
  settings: ThemeSettings;
  onSelectLayoutMode: (mode: LayoutMode) => void;
  onSelectStandbyMode: (mode: StandbyMode) => void;
  onChangeEyeColor: (hex: string) => void;
  onChangeAccentColor: (hex: string) => void;
  onToggleAmbientAura: (enabled: boolean) => void;
  onResetTheme: () => void;
  onColorPickerActiveChange?: (active: boolean) => void;
}

export const MiniSettingsTab: React.FC<MiniSettingsTabProps> = ({
  settings,
  onSelectLayoutMode,
  onSelectStandbyMode,
  onChangeEyeColor,
  onChangeAccentColor,
  onToggleAmbientAura,
  onResetTheme,
  onColorPickerActiveChange,
}) => {
  const accent = settings.accentColor;

  return (
    <div
      className="w-full h-full rounded-[16px] border border-white/[0.08] bg-white/[0.03] p-3 flex flex-col justify-between gap-2 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Row 1: Shape Mode (Attached vs Floating) + Standby Mode (Telemetry vs Chibi) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Gaya Bentuk */}
        <div className="space-y-1">
          <span className="block text-[9px] font-medium uppercase tracking-wider text-zinc-400">
            Gaya Bentuk
          </span>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-black/50 border border-white/[0.07]">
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
                  className={`py-1 px-2 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'text-white bg-white/[0.11] shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                  style={
                    active
                      ? { boxShadow: `inset 0 0 0 1px ${accent}66` }
                      : undefined
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Standby */}
        <div className="space-y-1">
          <span className="block text-[9px] font-medium uppercase tracking-wider text-zinc-400">
            Standby Capsule
          </span>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-black/50 border border-white/[0.07]">
            {(
              [
                { id: 'telemetry', label: 'Ring' },
                { id: 'chibi', label: 'Chibi' },
              ] as const
            ).map((opt) => {
              const active = settings.standbyMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectStandbyMode(opt.id)}
                  className={`py-1 px-2 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'text-white bg-white/[0.11] shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                  style={
                    active
                      ? { boxShadow: `inset 0 0 0 1px ${accent}66` }
                      : undefined
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Warna Mata Maskot + Accent Color */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Warna Mata Maskot */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-medium uppercase tracking-wider text-zinc-400">
              Warna Mata Maskot
            </span>
            <span className="text-[8.5px] font-mono text-zinc-500">
              {settings.eyeColor.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1">
            {EYE_COLOR_SWATCHES.map((swatch) => {
              const selected =
                settings.eyeColor.toUpperCase() === swatch.toUpperCase();
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => onChangeEyeColor(swatch)}
                  aria-label={`Warna mata ${swatch}`}
                  className="w-4 h-4 rounded-full transition-transform hover:scale-110 cursor-pointer border border-white/25"
                  style={{
                    backgroundColor: swatch,
                    outline: selected ? `2px solid ${swatch}` : 'none',
                    outlineOffset: selected ? '2px' : '0px',
                    boxShadow: selected ? `0 0 8px ${swatch}88` : undefined,
                  }}
                />
              );
            })}
            <input
              type="color"
              value={settings.eyeColor}
              onClick={() => onColorPickerActiveChange?.(true)}
              onFocus={() => onColorPickerActiveChange?.(true)}
              onBlur={() => onColorPickerActiveChange?.(false)}
              onChange={(e) => onChangeEyeColor(e.target.value)}
              title="Pilih Warna Mata Custom"
              aria-label="Pilih Warna Mata Custom"
              className="landlord-color-input w-5 h-4"
            />
          </div>
        </div>

        {/* Accent Color */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-medium uppercase tracking-wider text-zinc-400">
              Accent Color
            </span>
            <span className="text-[8.5px] font-mono text-zinc-500">
              {accent.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1">
            {ACCENT_SWATCHES.map((swatch) => {
              const selected = accent.toUpperCase() === swatch.toUpperCase();
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => onChangeAccentColor(swatch)}
                  aria-label={`Accent color ${swatch}`}
                  className="w-4 h-4 rounded-full transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    backgroundColor: swatch,
                    outline: selected ? `2px solid ${swatch}` : 'none',
                    outlineOffset: selected ? '2px' : '0px',
                    boxShadow: selected ? `0 0 8px ${swatch}88` : undefined,
                  }}
                />
              );
            })}
            <input
              type="color"
              value={accent}
              onClick={() => onColorPickerActiveChange?.(true)}
              onFocus={() => onColorPickerActiveChange?.(true)}
              onBlur={() => onColorPickerActiveChange?.(false)}
              onChange={(e) => onChangeAccentColor(e.target.value)}
              title="Pilih Accent Color Custom"
              aria-label="Pilih Accent Color Custom"
              className="landlord-color-input w-5 h-4"
            />
          </div>
        </div>
      </div>

      {/* Row 3: Ambient Aura Switch + Reset */}
      <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.07]">
        <button
          type="button"
          onClick={() => onToggleAmbientAura(!settings.ambientAura)}
          className="inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles
            strokeWidth={1.85}
            className="w-3.5 h-3.5"
            style={{ color: settings.ambientAura ? accent : '#71717A' }}
          />
          <span className="text-[10.5px] font-medium text-zinc-200">
            Ambient Aura
          </span>
          <span
            className="w-7 h-3.5 rounded-full p-0.5 transition-colors flex items-center"
            style={{
              backgroundColor: settings.ambientAura
                ? accent
                : 'rgba(113,113,122,0.35)',
              justifyContent: settings.ambientAura ? 'flex-end' : 'flex-start',
            }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white shadow-sm" />
          </span>
        </button>

        <button
          type="button"
          onClick={onResetTheme}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] text-[9.5px] text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          Reset
        </button>
      </div>
    </div>
  );
};
