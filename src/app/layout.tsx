import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CARI_KOS — Pencari kos Jakarta',
  description: 'Tumpukan kartu kos Jakarta: harga, jarak, fasilitas, dan kontak pemilik dalam satu layar.',
  openGraph: {
    title: 'CARI_KOS',
    description: 'Pilih kos satu kartu demi satu kartu.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0D0C0A',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${playfair.variable} ${inter.variable} bg-[#0D0C0A] text-[#F5F0E8] antialiased`}>
        <a className="skip-link" href="#main">Lewati ke konten utama</a>
        <div className="app-container">
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
