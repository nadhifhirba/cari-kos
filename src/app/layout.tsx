import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Red_Hat_Display, Red_Hat_Text, Red_Hat_Mono } from 'next/font/google';
import SiteHeader from '@/components/site-header';
import './globals.css';

const display = Red_Hat_Display({
  subsets: ['latin'],
  weight: ['500', '700', '900'],
  variable: '--font-display',
  display: 'swap',
});

const text = Red_Hat_Text({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-text',
  display: 'swap',
});

const mono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Lorong · cari kos lewat denah lorongnya',
  description:
    'Lorong menggambar daftar kos sebagai denah satu lorong: tiap pintu membawa sewa bulanan, jarak, fasilitas, dan kontak pemilik.',
  openGraph: {
    title: 'Lorong',
    description: 'Sepuluh pintu, satu lorong. Buka pintu yang cocok.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#b5532f',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${text.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Lewati ke denah
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="shell">
          {children}
        </main>
        <footer className="site-foot">
          <span>Lorong · daftar kos Jakarta, diperbarui 9 Des 2026</span>
          <span>Harga dan kontak adalah data contoh</span>
        </footer>
      </body>
    </html>
  );
}
