import {
  type AgendaItem,
  type DemoTrack,
  DOWNLOAD_CONFIG,
  type WindowsNotificationPayload,
} from '@/types/landlord';

export const LANDLORD_VERSION = DOWNLOAD_CONFIG.version.replace(/^v/i, '');

function makeAlbumCoverSvg(
  c1: string,
  c2: string,
  accent: string,
  ringOpacity = '0.38'
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient><radialGradient id="r" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.78"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect width="160" height="160" fill="url(#g)"/><rect width="160" height="160" fill="url(#r)"/><circle cx="80" cy="80" r="48" fill="none" stroke="rgba(255,255,255,${ringOpacity})" stroke-width="1.5"/><circle cx="80" cy="80" r="24" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/><circle cx="80" cy="80" r="6" fill="rgba(255,255,255,0.88)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'midnight-horizon',
    title: 'Midnight Horizon',
    artist: 'Kiasmos & Olafur',
    sourceApp: 'Spotify',
    duration: 184,
    albumArt: makeAlbumCoverSvg('#09142A', '#1E1B4B', '#38BDF8'),
    auroraFrom: '#38BDF8',
    auroraTo: '#8B5CF6',
    syncedLines: [
      { time: 0, text: 'Sunyi turun di atas layar malam' },
      { time: 5, text: 'Cahaya aurora menyapa tepi atas' },
      { time: 11, text: 'Tak ada bising yang mengganggu fokus' },
      { time: 17, text: 'Hanya ritme tenang mengikuti waktu' },
      { time: 23, text: 'Lirik mengalir lembut di samping nada' },
      { time: 29, text: 'Ruang kerja terasa lebih lapang' },
      { time: 36, text: 'Setiap ketukan jatuh di tempatnya' },
      { time: 43, text: 'Menemani malam hingga tuntas' },
      { time: 50, text: 'Tarik napas, biarkan pikiran jernih' },
      { time: 58, text: 'Lanjutkan langkah dengan tempo kalem' },
    ],
  },
  {
    id: 'paper-rain',
    title: 'Paper Rain',
    artist: 'Nils Frahm',
    sourceApp: 'Apple Music',
    duration: 176,
    albumArt: makeAlbumCoverSvg('#05261F', '#0F172A', '#10B981'),
    auroraFrom: '#10B981',
    auroraTo: '#38BDF8',
    syncedLines: [
      { time: 0, text: 'Rintik tipis menyentuh kaca jendela' },
      { time: 6, text: 'Tuts piano berbisik di latar belakang' },
      { time: 12, text: 'Meja rapi, jendela aplikasi tenang' },
      { time: 18, text: 'Fokus terjaga tanpa notifikasi berlebih' },
      { time: 25, text: 'Waktu berjalan dalam garis yang halus' },
      { time: 32, text: 'Setiap momen hadir tanpa tergesa' },
      { time: 40, text: 'Harmoni sunyi di tengah rutinitas' },
      { time: 48, text: 'Tenang hingga tetes hujan terakhir' },
    ],
  },
  {
    id: 'silent-orbit',
    title: 'Silent Orbit',
    artist: 'Tycho',
    sourceApp: 'YouTube Music',
    duration: 218,
    albumArt: makeAlbumCoverSvg('#240B36', '#111827', '#A855F7'),
    auroraFrom: '#A855F7',
    auroraTo: '#EC4899',
    syncedLines: [
      { time: 0, text: 'Mengorbit pelan di antara piksel gelap' },
      { time: 6, text: 'Synth hangat menyapu batas cakrawala' },
      { time: 12, text: 'Semua kontrol ada dalam satu sentuhan' },
      { time: 19, text: 'Minimalis, ringan, dan selalu siap' },
      { time: 26, text: 'Tak pernah menghalangi alur kerjamu' },
      { time: 34, text: 'Menjaga irama tetap seimbang' },
      { time: 42, text: 'Melayang bebas di tepi desktop' },
    ],
  },
];

export const INITIAL_AGENDA_ITEMS: AgendaItem[] = [
  {
    id: 'ag-1',
    title: 'Deep work: Desain antarmuka v1.1.0',
    time: '09:30',
    completed: true,
  },
  {
    id: 'ag-2',
    title: 'Finalisasi rilis Landlord v1.1.0',
    time: '16:30',
    completed: false,
  },
  {
    id: 'ag-3',
    title: 'Sesi fokus Pomodoro 25 menit',
    time: '19:45',
    completed: false,
  },
];

export const DEMO_WINDOWS_NOTIFICATIONS: WindowsNotificationPayload[] = [
  {
    appName: 'Landlord v1.1.0',
    title: 'Adaptive Dynamic Island Siap',
    body: 'Coba ganti Attached Notch ↔ Floating Island secara langsung.',
  },
  {
    appName: 'WhatsApp',
    title: 'Tim Desain Landlord',
    body: 'Build rilis Windows v1.1.0 resmi tersedia di GitHub.',
  },
  {
    appName: 'Discord',
    title: 'Nadia • #showcase',
    body: 'Coba klik maskot Chibi Dragon 4× untuk lihat Easter Egg!',
  },
];
