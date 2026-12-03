import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-sans-ui',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const jetBrainsMono = JetBrains_Mono({
  variable: '--font-mono-ui',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'Landlord — Smart Interactive Notch untuk Windows',
  description:
    'Aplikasi desktop Windows ultra-minimalis dengan Split Satellite Pills, kontrol media album art glassmorphism & lirik sinkron, notifikasi Windows, pipet warna layar, jadwal sholat, Pomodoro, dan telemetri sistem.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#07070A] text-zinc-100 selection:bg-sky-400/20 selection:text-sky-200">
        {children}
      </body>
    </html>
  );
}
