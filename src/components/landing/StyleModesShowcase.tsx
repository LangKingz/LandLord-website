'use client';

import React from 'react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';

export function StyleModesShowcase() {
  const {
    theme: { settings, computed, setLayoutMode, setStandbyMode },
    setIsPinned,
    setIsHovered,
    openSimulatorTab,
  } = useNotchSimulator();

  const applyPresetCard = (
    card: 'attached' | 'floating' | 'telemetry' | 'chibi'
  ) => {
    setIsPinned(false);
    setIsHovered(false);

    if (card === 'attached') {
      setLayoutMode('attached');
    } else if (card === 'floating') {
      setLayoutMode('floating');
    } else if (card === 'telemetry') {
      setStandbyMode('telemetry');
    } else {
      setStandbyMode('chibi');
    }
  };

  const modes = [
    {
      id: 'attached' as const,
      title: 'Attached Notch Mode',
      desc: 'Menempel rata di top: 0 dengan Pure Matte Black #050507, kurva bahu SVG cekung, dan satelit ikut menempel.',
      active: settings.layoutMode === 'attached',
    },
    {
      id: 'floating' as const,
      title: 'Floating Dynamic Island',
      desc: 'Melayang di top: 12px berbentuk kapsul bulat penuh dengan satelit melayang dan transisi spring mulus.',
      active: settings.layoutMode === 'floating',
    },
    {
      id: 'telemetry' as const,
      title: 'Standby: Telemetry Ring',
      desc: 'Cincin baterai hijau melingkar di kiri, jam digital HH:mm putih di tengah, dan 5 batang equalizer di kanan.',
      active: settings.standbyMode === 'telemetry',
    },
    {
      id: 'chibi' as const,
      title: 'Standby: Chibi Companion',
      desc: 'Siluet naga chibi dengan eye-tracking kursor, headset musik, serta Easter Egg rahasia pada klik ke-4.',
      active: settings.standbyMode === 'chibi',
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
              Mode Bentuk & Standby v1.1.0
            </p>
            <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-tight text-zinc-100">
              Klik gaya di bawah untuk langsung melihat transformasinya di atas.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => openSimulatorTab('settings')}
            className="self-start sm:self-auto px-4 py-2 rounded-full border border-white/[0.1] bg-white/[0.03] text-[12px] font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-all cursor-pointer"
          >
            Buka Customizer Simulator
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applyPresetCard(item.id)}
              className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                item.active
                  ? 'bg-white/[0.06] border-white/25'
                  : 'bg-white/[0.015] border-white/[0.07] hover:bg-white/[0.04]'
              }`}
              style={
                item.active
                  ? {
                      borderColor: computed.accent,
                      boxShadow: computed.ambientAura
                        ? `0 0 26px -12px ${computed.accent}66`
                        : undefined,
                    }
                  : undefined
              }
            >
              {/* Minimal Bezel Thumbnail */}
              <div className="w-full h-11 rounded-xl bg-[#050507] border border-white/[0.08] flex justify-center items-start gap-1.5 mb-3.5 overflow-hidden">
                {item.id === 'attached' && (
                  <>
                    <span className="w-5 h-3 rounded-b-md bg-white/15" />
                    <span
                      className="w-16 h-4 rounded-b-lg"
                      style={{
                        backgroundColor: item.active ? computed.accent : '#27272A',
                      }}
                    />
                    <span className="w-5 h-3 rounded-b-md bg-white/15" />
                  </>
                )}
                {item.id === 'floating' && (
                  <>
                    <span className="w-5 h-3 rounded-full bg-white/15 mt-2.5" />
                    <span
                      className="w-16 h-3.5 rounded-full mt-2"
                      style={{
                        backgroundColor: item.active ? computed.accent : '#27272A',
                      }}
                    />
                    <span className="w-5 h-3 rounded-full bg-white/15 mt-2.5" />
                  </>
                )}
                {item.id === 'telemetry' && (
                  <div className="mt-2.5 px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/10 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400" />
                    <span className="text-[9px] font-semibold text-white tabular-nums">
                      22:10
                    </span>
                    <span className="flex items-end gap-[1.5px] h-2">
                      <span className="w-[1.5px] h-1 bg-white/60 rounded-full" />
                      <span className="w-[1.5px] h-2 bg-white/80 rounded-full" />
                      <span className="w-[1.5px] h-1.5 bg-white/60 rounded-full" />
                    </span>
                  </div>
                )}
                {item.id === 'chibi' && (
                  <div className="mt-2.5 px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/10 flex items-center gap-2">
                    <span className="inline-flex items-center gap-[3px]">
                      <span className="w-1 h-1.5 rounded-full bg-white" />
                      <span className="w-1 h-1.5 rounded-full bg-white" />
                    </span>
                    <span className="text-[9px] font-semibold text-white tabular-nums">
                      22:10
                    </span>
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: computed.accent }}
                    />
                  </div>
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
