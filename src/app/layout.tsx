import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Space_Grotesk, IBM_Plex_Mono } from 'next/font/google';
import SiteHeader from '@/components/site-header';
import './globals.css';

const grotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-grotesk',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cari Kos · denah lorong kamar kos Jakarta',
  description:
    'Cari Kos menampilkan satu lorong kos sebagai denah: tiap pintu membawa harga, jarak, fasilitas, dan kontak pemilik kamar.',
  openGraph: {
    title: 'Cari Kos',
    description: 'Sepuluh pintu, satu lorong. Buka pintu yang kosong.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f4f1e6',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${grotesk.variable} ${plexMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Lewati ke isi denah
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="shell">
          {children}
        </main>
        <footer className="site-foot">
          <span className="mono">Cari Kos · Jakarta</span>
          <span className="mono">Data contoh, bukan listing asli</span>
        </footer>
      </body>
    </html>
  );
}
