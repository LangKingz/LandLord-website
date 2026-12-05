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

export function DownloadSection() {
  const {
    theme: { computed },
    release,
  } = useNotchSimulator();

  return (
    <section
      id="download"
      className="w-full max-w-4xl mx-auto px-5 sm:px-8 pt-12 pb-24"
    >
      <div className="rounded-3xl border border-white/[0.09] bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-7 sm:p-11 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/[0.09] bg-white/[0.03] text-[11px] font-medium text-zinc-300 mb-5">
          <Sparkles className="w-3 h-3" style={{ color: computed.accent }} />
          Rilis Resmi Windows · {release.version}
        </span>

        <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-tight text-white">
          Siap membawa Landlord {release.version} ke desktop Anda?
        </h2>
        <p className="mt-3 max-w-lg mx-auto text-[14px] leading-relaxed text-zinc-400">
          Nikmati Attached Notch & Floating Dynamic Island, Adaptive Satellites,
          Chibi Dragon Companion, Android Quick Settings, Split Lyrics aurora,
          Quick Translate, dan QR Drop lokal — ringan dan 100% privat.
        </p>

        {/* Direct GitHub Latest Release Download CTA */}
        <div className="mt-8 flex flex-col items-center gap-3.5">
          <a
            href={release.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full text-[13.5px] font-semibold text-slate-950 transition-transform hover:scale-[1.02] active:scale-[0.99]"
            style={{
              backgroundColor: computed.accent,
              boxShadow: `0 12px 32px -10px ${computed.accent}66`,
            }}
          >
            <Download strokeWidth={2} className="w-4 h-4" />
            Download Landlord {release.version} for Windows
          </a>

          <a
            href={release.releasePageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <span>Lihat catatan rilis terbaru di GitHub</span>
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
            <p className="text-[11px] text-zinc-500">Versi Rilis</p>
            <p className="text-[12.5px] font-medium text-zinc-200 mt-0.5">
              {release.version} ({release.fileSizeLabel})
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
            <p className="text-[11px] text-zinc-500">Sumber Rilis</p>
            <p className="text-[12.5px] font-medium text-zinc-200 mt-0.5">
              GitHub Releases Auto-Sync
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
