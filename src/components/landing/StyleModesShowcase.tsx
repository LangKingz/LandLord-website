'use client';

import React from 'react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';

export function StyleModesShowcase() {
  const {
    theme: { settings, computed, setLayoutMode, setAutoHideOnBrowse },
    isFocusMode,
    setIsFocusMode,
    setIsPinned,
    setIsHovered,
    setIsSettingsOpen,
    toggleSettingsSimulator,
  } = useNotchSimulator();

  const applyMode = (
    mode: 'attached' | 'floating' | 'focus' | 'stealth'
  ) => {
    setIsPinned(false);
    setIsHovered(false);
    setIsSettingsOpen(false);

    if (mode === 'attached') {
      setAutoHideOnBrowse(false);
      setIsFocusMode(false);
      setLayoutMode('attached');
    } else if (mode === 'floating') {
      setAutoHideOnBrowse(false);
      setIsFocusMode(false);
      setLayoutMode('floating');
    } else if (mode === 'focus') {
      setAutoHideOnBrowse(false);
      setIsFocusMode(true);
    } else {
      setIsFocusMode(false);
      setAutoHideOnBrowse(true);
    }
  };

  const modes = [
    {
      id: 'attached' as const,
      title: 'Attached + Satellites',
      desc: 'Menyatu di tepi atas layar dengan lekukan SVG cubic-bezier & satellite pills.',
      active:
        settings.layoutMode === 'attached' &&
        !isFocusMode &&
        !settings.autoHideOnBrowse,
    },
    {
      id: 'floating' as const,
      title: 'Floating Island',
      desc: 'Mengambang 10px di bawah bezel atas dengan sudut membulat lembut.',
      active:
        settings.layoutMode === 'floating' &&
        !isFocusMode &&
        !settings.autoHideOnBrowse,
    },
    {
      id: 'focus' as const,
      title: 'Slim Focus (96×22px)',
      desc: 'Menyusut menjadi kapsul mikro dan meredam banner notifikasi saat fokus.',
      active: isFocusMode && !settings.autoHideOnBrowse,
    },
    {
      id: 'stealth' as const,
      title: 'Stealth Peek (8px)',
      desc: 'Otomatis menipis saat browsing agar tampilan web atau dokumen Anda penuh.',
      active: settings.autoHideOnBrowse,
    },
  ];

  return (
    <section
      id="gaya"
      className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <div className="rounded-3xl border border-white/[0.08] bg-white/[0.015] p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-lg">
            <p
              className="text-[11px] font-medium uppercase tracking-[0.14em] mb-2"
              style={{ color: computed.accent }}
            >
              Geometri & Kustomisasi
            </p>
            <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-tight text-zinc-100">
              Klik salah satu bentuk untuk langsung melihatnya di notch atas.
            </h2>
          </div>

          <button
            type="button"
            onClick={toggleSettingsSimulator}
            className="self-start sm:self-auto px-4 py-2 rounded-full border border-white/[0.1] bg-white/[0.03] text-[12px] font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-all cursor-pointer"
          >
            Atur Satelit, Warna & Kota
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applyMode(item.id)}
              className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                item.active
                  ? 'bg-white/[0.06] border-white/25'
                  : 'bg-white/[0.015] border-white/[0.07] hover:bg-white/[0.04]'
              }`}
              style={
                item.active
                  ? {
                      borderColor: computed.accent,
                      boxShadow: settings.glowMode
                        ? `0 0 24px -10px ${computed.accent}55`
                        : undefined,
                    }
                  : undefined
              }
            >
              {/* Minimal Bezel Thumbnail */}
              <div className="w-full h-11 rounded-xl bg-black/50 border border-white/[0.07] flex justify-center items-start gap-1.5 mb-3.5 overflow-hidden">
                {item.id === 'attached' && (
                  <>
                    <span className="w-5 h-2.5 rounded-full bg-white/15 mt-0.5" />
                    <span
                      className="w-14 h-4 rounded-b-md"
                      style={{
                        backgroundColor: item.active ? computed.accent : '#27272A',
                      }}
                    />
                    <span className="w-5 h-2.5 rounded-full bg-white/15 mt-0.5" />
                  </>
                )}
                {item.id === 'floating' && (
                  <>
                    <span className="w-4 h-2.5 rounded-full bg-white/15 mt-2.5" />
                    <span
                      className="w-14 h-3.5 rounded-full mt-2"
                      style={{
                        backgroundColor: item.active ? computed.accent : '#27272A',
                      }}
                    />
                    <span className="w-4 h-2.5 rounded-full bg-white/15 mt-2.5" />
                  </>
                )}
                {item.id === 'focus' && (
                  <span
                    className="w-9 h-2.5 rounded-b-full"
                    style={{
                      backgroundColor: item.active ? computed.accent : '#27272A',
                    }}
                  />
                )}
                {item.id === 'stealth' && (
                  <span
                    className="w-12 h-1 rounded-b-full"
                    style={{
                      backgroundColor: item.active ? computed.accent : '#52525B',
                    }}
                  />
                )}
              </div>

              <p className="text-[13.5px] font-medium text-zinc-100 mb-1">
                {item.title}
              </p>
              <p className="text-[12px] leading-relaxed text-zinc-400">
                {item.desc}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
