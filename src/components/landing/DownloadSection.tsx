'use client';

import React from 'react';
import {
  ArrowUpRight,
  Download,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';
import { DOWNLOAD_CONFIG } from '@/types/landlord';

const GITHUB_RELEASES_URL = 'https://github.com/LangKingz/LandLord/releases';

export function DownloadSection() {
  const {
    theme: { computed },
  } = useNotchSimulator();

  return (
    <section
      id="download"
      className="w-full max-w-4xl mx-auto px-5 sm:px-8 pt-12 pb-24"
    >
      <div className="rounded-3xl border border-white/[0.09] bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-7 sm:p-11 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/[0.09] bg-white/[0.03] text-[11px] font-medium text-zinc-300 mb-5">
          <Sparkles className="w-3 h-3" style={{ color: computed.accent }} />
          Rilis Resmi Windows · {DOWNLOAD_CONFIG.version}
        </span>

        <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-white">
          Siap merapikan desktop Windows Anda?
        </h2>
        <p className="mt-3 max-w-lg mx-auto text-[14px] leading-relaxed text-zinc-400">
          Lengkap dengan Split Satellite Pills, Notifikasi Windows di Notch,
          Screen Eyedropper, Album Art Glassmorphism, serta Jadwal Sholat.
          Ringan di memori dan bekerja 100% lokal.
        </p>

        {/* Direct GitHub Release Download CTA */}
        <div className="mt-8 flex flex-col items-center gap-3.5">
          <a
            href={DOWNLOAD_CONFIG.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full text-[13.5px] font-semibold text-slate-950 transition-transform hover:scale-[1.02] active:scale-[0.99]"
            style={{
              backgroundColor: computed.accent,
              boxShadow: `0 12px 32px -10px ${computed.accent}66`,
            }}
          >
            <Download strokeWidth={2} className="w-4 h-4" />
            Unduh {DOWNLOAD_CONFIG.appName} {DOWNLOAD_CONFIG.version} (
            {DOWNLOAD_CONFIG.fileSize})
          </a>

          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <span>Lihat semua rilis & catatan versi di GitHub</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Technical Specs Strip */}
        <div className="mt-9 pt-6 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
          <div>
            <p className="text-[11px] text-zinc-500">Sistem Operasi</p>
            <p className="text-[12.5px] font-medium text-zinc-200 mt-0.5">
              {DOWNLOAD_CONFIG.osRequirement}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Ukuran Installer</p>
            <p className="text-[12.5px] font-medium text-zinc-200 mt-0.5">
              {DOWNLOAD_CONFIG.fileSize} (.exe)
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Privasi</p>
            <p className="text-[12.5px] font-medium text-zinc-200 mt-0.5 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              100% Lokal
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Pembaruan</p>
            <p className="text-[12.5px] font-medium text-zinc-200 mt-0.5">
              Auto-Check Bawaan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
