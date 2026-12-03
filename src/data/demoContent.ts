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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient><radialGradient id="r" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.72"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect width="160" height="160" fill="url(#g)"/><rect width="160" height="160" fill="url(#r)"/><circle cx="80" cy="80" r="46" fill="none" stroke="rgba(255,255,255,${ringOpacity})" stroke-width="1.5"/><circle cx="80" cy="80" r="24" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/><circle cx="80" cy="80" r="6" fill="rgba(255,255,255,0.85)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'midnight-horizon',
    title: 'Midnight Horizon',
    artist: 'Kiasmos & Olafur',
    sourceApp: 'Spotify',
    duration: 214,
    albumArt: makeAlbumCoverSvg('#0B132B', '#1C2541', '#38BDF8'),
    syncedLines: [
      { time: 0, text: 'Sunyi turun di atas layar malam' },
      { time: 6, text: 'Cahaya lembut mengikuti arah pandang' },
      { time: 13, text: 'Tak ada bising yang mengganggu fokus' },
      { time: 20, text: 'Hanya ritme tenang di tepi atas' },
      { time: 27, text: 'Mengalir pelan bersama detik waktu' },
      { time: 35, text: 'Ruang kerja terasa lebih lapang' },
      { time: 43, text: 'Setiap nada jatuh tepat pada tempatnya' },
      { time: 52, text: 'Menemani malam hingga selesai' },
      { time: 62, text: 'Tarik napas, biarkan pikiran jernih' },
      { time: 72, text: 'Lanjutkan langkah dengan tempo kalem' },
    ],
  },
  {
    id: 'paper-rain',
    title: 'Paper Rain',
    artist: 'Nils Frahm',
    sourceApp: 'Apple Music',
    duration: 186,
    albumArt: makeAlbumCoverSvg('#06241F', '#0F172A', '#10B981'),
    syncedLines: [
      { time: 0, text: 'Rintik tipis menyentuh kaca jendela' },
      { time: 7, text: 'Tuts piano berbisik di latar belakang' },
      { time: 15, text: 'Meja rapi, jendela aplikasi tenang' },
      { time: 23, text: 'Fokus terjaga tanpa notifikasi berlebih' },
      { time: 31, text: 'Waktu berjalan dalam garis yang halus' },
      { time: 40, text: 'Setiap momen hadir tanpa tergesa' },
      { time: 50, text: 'Harmoni sunyi di tengah rutinitas' },
    ],
  },
  {
    id: 'silent-orbit',
    title: 'Silent Orbit',
    artist: 'Tycho',
    sourceApp: 'YouTube Music',
    duration: 242,
    albumArt: makeAlbumCoverSvg('#240B36', '#111827', '#A855F7'),
    syncedLines: [
      { time: 0, text: 'Mengorbit pelan di antara piksel gelap' },
      { time: 8, text: 'Synth hangat menyapu batas cakrawala' },
      { time: 16, text: 'Semua kontrol ada dalam satu sentuhan' },
      { time: 24, text: 'Minimalis, ringan, dan selalu siap' },
      { time: 33, text: 'Tak pernah menghalangi alur kerjamu' },
      { time: 42, text: 'Menjaga irama tetap seimbang' },
    ],
  },
];

export const INITIAL_AGENDA_ITEMS: AgendaItem[] = [
  {
    id: 'ag-1',
    title: 'Deep work: Desain antarmuka',
    time: '09:30',
    completed: true,
  },
  {
    id: 'ag-2',
    title: 'Review rilis Landlord v1.2',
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
    appName: 'WhatsApp',
    title: 'Tim Desain Landlord',
    body: 'Build rilis Windows v1.2 sudah siap diuji.',
  },
  {
    appName: 'Outlook',
    title: 'Product Sync · 15 menit lagi',
    body: 'Agenda: Finalisasi animasi Satellite Pills.',
  },
  {
    appName: 'Discord',
    title: 'Nadia • #general',
    body: 'Eyedropper HEX di notch atas sangat membantu!',
  },
];
