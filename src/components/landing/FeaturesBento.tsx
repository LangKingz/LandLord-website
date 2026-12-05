'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Eye,
  Languages,
  LayoutGrid,
  Music2,
  PanelTop,
  SlidersHorizontal,
} from 'lucide-react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';

export function FeaturesBento() {
  const {
    theme: { computed, setLayoutMode, setStandbyMode },
    openSimulatorTab,
    triggerEasterEggNow,
  } = useNotchSimulator();

  return (
    <section
      id="fitur"
      className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24"
    >
      <div className="max-w-xl mb-10 sm:mb-12">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.14em] mb-2.5"
          style={{ color: computed.accent }}
        >
          Ekosistem Landlord v1.1.0
        </p>
        <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-tight text-zinc-100 leading-tight">
          Satu kapsul adaptif dengan seluruh kontrol cepat, lirik, dan utilitas.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Mode Bentuk Ganda + Satelit Adaptif */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <PanelTop
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Attached Notch & Dynamic Island
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Beralih instan antara Notch Pure Matte Black (#050507) berlekuk
              SVG cekung dan kapsul Dynamic Island melayang. Satelit Wi-Fi Ping
              & Prayer Countdown otomatis menyesuaikan bentuknya.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Adaptive Multi-Pill Satellites
            </span>
            <button
              type="button"
              onClick={() => setLayoutMode('floating')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Coba Island →
            </button>
          </div>
        </motion.div>

        {/* Card 2: Chibi Dragon Mascot */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <Eye
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Chibi Dragon Silhouette
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Maskot naga chibi hitam pekat dengan tanduk mungil, mata oval
              putih bercahaya yang mengikuti kursor, headset chibi saat musik
              diputar, serta Easter Egg rahasia pada klik ke-4.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Eye Tracking · Klik 4×
            </span>
            <button
              type="button"
              onClick={() => {
                setStandbyMode('chibi');
                triggerEasterEggNow();
              }}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Picu Easter Egg →
            </button>
          </div>
        </motion.div>

        {/* Card 3: Android Quick Settings & Media Bento */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <LayoutGrid
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Android Quick Settings Bento
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Kotak toggle cepat 2×2 gaya Android untuk Wi-Fi, Bluetooth, Focus
              Mode, dan Screenshot yang menyala warna aksen saat aktif,
              berdampingan rapi dengan Compact Media Card.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Tab 1 · Floating Glass Dock
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('quick')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Buka Quick →
            </button>
          </div>
        </motion.div>

        {/* Card 4: Media Player & Split Lyrics */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <Music2
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Media Player & Split Lyrics
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Layout 2 kolom simetris berlatar hitam dengan gradasi aurora
              lembut: kontrol pemutar musik di kiri dan lirik berjalan otomatis
              dengan highlight putih terang di kanan.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Tab 2 · Auto-Scrolling Lyrics
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('media')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Lihat Lirik →
            </button>
          </div>
        </motion.div>

        {/* Card 5: Quick Translate & QR Drop */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <Languages
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Quick Translate & QR Drop
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Terjemahkan kalimat singkat secara instan langsung dari notch dan
              bagikan file atau teks ke ponsel melalui pratinjau QR Code
              transfer lokal berkecepatan tinggi.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Tab 3 · Utilitas Instan
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('utilities')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Coba Utilitas →
            </button>
          </div>
        </motion.div>

        {/* Card 6: Ambient Aura & Live Customizer */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <SlidersHorizontal
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Ambient Aura & Customizer
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Ganti warna mata maskot, accent color, mode standby Telemetry Ring
              atau Chibi Companion, serta pendaran radial Ambient Aura lembut
              langsung dari Floating Glass Dock.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Tab 4 · Personalisasi Live
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('settings')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Kustomisasi →
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
