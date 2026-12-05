'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Languages, QrCode, Wifi } from 'lucide-react';

interface UtilitiesTabProps {
  accentColor: string;
}

type TranslateDirection = 'id-en' | 'en-id';
type QrPayloadKind = 'pdf' | 'photo' | 'text';

const PHRASE_MAP_ID_EN: Record<string, string> = {
  'fokus kerja di desktop': 'Stay focused on your desktop',
  'halo dunia': 'Hello world',
  'selamat pagi': 'Good morning',
  'selamat malam': 'Good evening',
  'terima kasih': 'Thank you very much',
  'terima kasih banyak': 'Thank you so much',
  'apa kabar': 'How are you doing?',
  'sedang bekerja': 'Currently working',
  'kirim file cepat': 'Send files quickly',
  'mode fokus aktif': 'Focus mode enabled',
  'minum kopi dulu': 'Grab a coffee first',
};

const WORD_MAP_ID_EN: Record<string, string> = {
  halo: 'hello',
  hai: 'hi',
  dunia: 'world',
  selamat: 'good',
  pagi: 'morning',
  siang: 'afternoon',
  sore: 'evening',
  malam: 'night',
  fokus: 'focus',
  kerja: 'work',
  bekerja: 'working',
  di: 'on',
  desktop: 'desktop',
  layar: 'screen',
  terima: 'thank',
  kasih: 'you',
  cepat: 'fast',
  kirim: 'send',
  file: 'file',
  musik: 'music',
  lagu: 'song',
  saya: 'I',
  aku: 'I',
  kamu: 'you',
  anda: 'you',
  hari: 'day',
  ini: 'today',
  keren: 'awesome',
  bagus: 'great',
  kopi: 'coffee',
  tenang: 'calm',
  aktif: 'active',
  naga: 'dragon',
};

const PHRASE_MAP_EN_ID: Record<string, string> = Object.fromEntries(
  Object.entries(PHRASE_MAP_ID_EN).map(([k, v]) => [v.toLowerCase(), k])
);

const WORD_MAP_EN_ID: Record<string, string> = Object.fromEntries(
  Object.entries(WORD_MAP_ID_EN).map(([k, v]) => [v.toLowerCase(), k])
);

function simulateTranslate(input: string, dir: TranslateDirection): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  const phraseMap = dir === 'id-en' ? PHRASE_MAP_ID_EN : PHRASE_MAP_EN_ID;
  if (phraseMap[lower]) {
    const exact = phraseMap[lower];
    return exact.charAt(0).toUpperCase() + exact.slice(1);
  }

  const wordMap = dir === 'id-en' ? WORD_MAP_ID_EN : WORD_MAP_EN_ID;
  const translatedWords = trimmed.split(/\s+/).map((token) => {
    const clean = token.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const mapped = wordMap[clean];
    if (!mapped) return token;
    return token.replace(new RegExp(clean, 'i'), mapped);
  });

  const result = translatedWords.join(' ');
  const isUnchanged = result.toLowerCase() === lower;
  if (isUnchanged) {
    return dir === 'id-en'
      ? `[EN] ${trimmed}`
      : `[ID] ${trimmed}`;
  }
  return result.charAt(0).toUpperCase() + result.slice(1);
}

/** Deterministic 21x21 QR matrix generator with authentic finder + timing patterns */
function buildQrMatrix(payload: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = inOuter && (onBorder || inCore);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    grid[6][i] = i % 2 === 0;
    reserved[i][6] = true;
    grid[i][6] = i % 2 === 0;
  }

  // Deterministic hash seed from payload string
  let seed = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    seed ^= payload.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue;
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      grid[r][c] = (Math.abs(seed) % 100) < 48;
    }
  }

  return grid;
}

const QR_PRESETS: Array<{ id: QrPayloadKind; label: string; detail: string }> = [
  { id: 'pdf', label: 'Deck.pdf', detail: '2.4 MB · LAN' },
  { id: 'photo', label: 'Snap.png', detail: '840 KB · LAN' },
  { id: 'text', label: 'Teks', detail: 'Sinkron Translate' },
];

export const UtilitiesTab: React.FC<UtilitiesTabProps> = ({ accentColor }) => {
  const [direction, setDirection] = useState<TranslateDirection>('id-en');
  const [sourceText, setSourceText] = useState('Fokus kerja di desktop');
  const [copied, setCopied] = useState(false);
  const [qrKind, setQrKind] = useState<QrPayloadKind>('pdf');

  const translatedText = useMemo(
    () => simulateTranslate(sourceText, direction),
    [sourceText, direction]
  );

  const qrPayload = useMemo(() => {
    if (qrKind === 'pdf') return 'http://192.168.1.14:4820/drop/Landlord_Deck_v1.1.pdf';
    if (qrKind === 'photo') return 'http://192.168.1.14:4820/drop/Screenshot_Desktop.png';
    return `http://192.168.1.14:4820/text?q=${encodeURIComponent(translatedText || sourceText)}`;
  }, [qrKind, translatedText, sourceText]);

  const qrMatrix = useMemo(() => buildQrMatrix(qrPayload), [qrPayload]);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!translatedText) return;
    navigator.clipboard?.writeText(translatedText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const swapDirection = () => {
    setDirection((prev) => (prev === 'id-en' ? 'en-id' : 'id-en'));
    if (translatedText && !translatedText.startsWith('[')) {
      setSourceText(translatedText);
    }
  };

  return (
    <div
      className="w-full h-full grid grid-cols-1 sm:grid-cols-[1.22fr_1fr] gap-2.5 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* LEFT CARD: Quick Translate Mini Demo */}
      <div className="rounded-[16px] border border-white/[0.08] bg-white/[0.03] p-2.5 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Languages
              strokeWidth={1.9}
              className="w-3.5 h-3.5 shrink-0"
              style={{ color: accentColor }}
            />
            <span className="text-[10.5px] font-semibold text-zinc-100">
              Quick Translate
            </span>
          </div>

          <button
            type="button"
            onClick={swapDirection}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/[0.11] text-[9.5px] font-medium text-zinc-200 transition-colors cursor-pointer"
          >
            <span>{direction === 'id-en' ? 'ID' : 'EN'}</span>
            <ArrowLeftRight className="w-2.5 h-2.5" style={{ color: accentColor }} />
            <span>{direction === 'id-en' ? 'EN' : 'ID'}</span>
          </button>
        </div>

        {/* Input box */}
        <input
          type="text"
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Ketik teks singkat..."
          aria-label="Teks untuk diterjemahkan"
          maxLength={64}
          className="w-full h-7 px-2.5 rounded-lg bg-black/50 border border-white/[0.09] text-[10.5px] text-white placeholder:text-zinc-500 outline-none focus:border-white/25 transition-colors"
        />

        {/* Quick phrase chips */}
        <div className="flex items-center gap-1 overflow-hidden">
          {(direction === 'id-en'
            ? ['Halo dunia', 'Terima kasih', 'Mode fokus aktif']
            : ['Hello world', 'Good morning', 'Focus mode enabled']
          ).map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => setSourceText(phrase)}
              className="px-1.5 py-0.5 rounded-md bg-white/[0.04] hover:bg-white/[0.09] text-[8.5px] text-zinc-400 hover:text-zinc-100 truncate transition-colors cursor-pointer"
            >
              {phrase}
            </button>
          ))}
        </div>

        {/* Translated output box */}
        <div className="rounded-xl bg-black/45 border border-white/[0.07] px-2.5 py-1.5 flex items-center justify-between gap-2 min-h-[34px]">
          <p className="text-[10.5px] font-medium text-white truncate">
            {translatedText || 'Hasil terjemahan muncul di sini'}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            title="Salin terjemahan"
            aria-label="Salin terjemahan"
            className="p-1 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {/* RIGHT CARD: QR Drop Local Transfer Preview */}
      <div className="rounded-[16px] border border-white/[0.08] bg-white/[0.03] p-2.5 flex flex-col justify-between items-center gap-1.5">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <QrCode
              strokeWidth={1.9}
              className="w-3.5 h-3.5"
              style={{ color: accentColor }}
            />
            <span className="text-[10.5px] font-semibold text-zinc-100">
              QR Drop
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[8.5px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded-full">
            <Wifi className="w-2.5 h-2.5" />
            LAN
          </span>
        </div>

        {/* Crisp SVG QR Code Preview */}
        <div className="flex items-center gap-2.5 w-full justify-center">
          <div className="p-1.5 rounded-xl bg-white shadow-md shrink-0">
            <svg
              viewBox="0 0 21 21"
              className="w-[62px] h-[62px] block"
              shapeRendering="crispEdges"
              aria-label="Pratinjau QR Code Transfer Lokal"
            >
              <rect width="21" height="21" fill="#FFFFFF" />
              {qrMatrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width={1}
                      height={1}
                      fill="#050507"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            {QR_PRESETS.map((preset) => {
              const active = qrKind === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setQrKind(preset.id)}
                  className={`w-full text-left px-2 py-1 rounded-lg border text-[9px] transition-colors cursor-pointer ${
                    active
                      ? 'text-white bg-white/[0.08]'
                      : 'text-zinc-400 border-white/[0.06] hover:bg-white/[0.04]'
                  }`}
                  style={
                    active
                      ? { borderColor: `${accentColor}88` }
                      : undefined
                  }
                >
                  <p className="font-medium truncate leading-tight">
                    {preset.label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[8.5px] font-mono text-zinc-500 truncate w-full text-center">
          192.168.1.14:4820 · Pindai dari HP
        </p>
      </div>
    </div>
  );
};
