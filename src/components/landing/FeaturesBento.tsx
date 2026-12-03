'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  CalendarDays,
  Cpu,
  Eye,
  LayoutGrid,
  Music,
  Pipette,
  Timer,
} from 'lucide-react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';

export function FeaturesBento() {
  const {
    theme: { computed },
    openSimulatorTab,
    toggleSettingsSimulator,
    triggerWindowsNotifPreview,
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
          Ekosistem Desktop Lengkap
        </p>
        <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-tight text-zinc-100 leading-tight">
          Semua yang Anda butuhkan di desktop, tersembunyi rapi di tepi atas.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Maskot Landlord */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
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
              Maskot Landlord Reaktif
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Mata mengikuti arah kursor dengan fisika pegas, berkedip alami,
              gembira saat musik aktif (^ ^), mendatar saat mute (- -), hingga
              tertidur pulas (◡ ◡ z) ketika desktop diam.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/[0.06] text-[10.5px] text-zinc-400">
            <span className="px-2 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.06]">
              Eye Tracking
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.06]">
              Wake-Up Spring
            </span>
          </div>
        </motion.div>

        {/* Card 2: Split Satellite Pills */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.05 }}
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
              Split Satellite Pills (1–3 Slot)
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Kapsul satelit di sisi kiri & kanan notch untuk status Audio EQ,
              persentase baterai & kilatan charging, ping Wi-Fi real-time, serta
              hitung mundur pengingat aktif.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Audio · Baterai · Wi-Fi · Agenda
            </span>
            <button
              type="button"
              onClick={toggleSettingsSimulator}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Atur Slot →
            </button>
          </div>
        </motion.div>

        {/* Card 3: Media Glassmorphism & Synced Lyrics */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <Music
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Album Art Glassmorphism & Lirik
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Latar buram adaptif dari sampul album lagu yang sedang diputar,
              lirik tersinkron 3-baris plus Mini Lyrics di mode standby, dan
              Volume HUD instan via scroll wheel.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Spotify · YouTube · Apple Music
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('media')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Buka Media →
            </button>
          </div>
        </motion.div>

        {/* Card 4: Notifikasi Windows & Eyedropper */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center gap-0.5">
              <Bell
                strokeWidth={1.75}
                className="w-3.5 h-3.5"
                style={{ color: computed.accent }}
              />
              <Pipette
                strokeWidth={1.75}
                className="w-3.5 h-3.5 text-zinc-400"
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Notifikasi Windows & Pipet Warna
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Tampilkan notifikasi aplikasi Windows langsung di notch (otomatis
              hening saat Focus Mode) serta pipet warna layar yang menyalin kode
              #HEX ke clipboard dalam sekali klik.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Toast Banner · Copy HEX
            </span>
            <button
              type="button"
              onClick={triggerWindowsNotifPreview}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Uji Notifikasi →
            </button>
          </div>
        </motion.div>

        {/* Card 5: Kalender, To-Do & Jadwal Sholat */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
              <CalendarDays
                strokeWidth={1.75}
                className="w-4 h-4"
                style={{ color: computed.accent }}
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Agenda, To-Do & Jadwal Sholat
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Catat agenda harian dan lihat hitung mundurnya di satellite pill.
              Aktifkan Jadwal Sholat otomatis berdasarkan kota dengan pengingat
              waktu adzan langsung di kapsul.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              5 Waktu · Pengingat Adzan
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('calendar')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Lihat Kalender →
            </button>
          </div>
        </motion.div>

        {/* Card 6: Pomodoro & System Telemetry */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 flex flex-col justify-between gap-6 hover:border-white/[0.14] transition-colors"
        >
          <div className="space-y-2.5">
            <div className="w-8 h-8 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center gap-0.5">
              <Timer
                strokeWidth={1.75}
                className="w-3.5 h-3.5"
                style={{ color: computed.accent }}
              />
              <Cpu
                strokeWidth={1.75}
                className="w-3.5 h-3.5 text-zinc-400"
              />
            </div>
            <h3 className="text-[15.5px] font-semibold text-zinc-100">
              Pomodoro & Telemetri CPU/RAM
            </h3>
            <p className="text-[13px] leading-relaxed text-zinc-400">
              Timer fokus dengan transisi otomatis ke Slim Focus Mode (96×22px),
              dilengkapi grafik sparkline CPU, RAM, suhu, dan trafik jaringan
              secara real-time.
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-[11px] text-zinc-500">
              Slim Focus · Live Sparkline
            </span>
            <button
              type="button"
              onClick={() => openSimulatorTab('system')}
              className="text-[11px] font-medium hover:underline cursor-pointer"
              style={{ color: computed.accent }}
            >
              Buka Telemetri →
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
