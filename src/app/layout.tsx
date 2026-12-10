import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/red-hat-display/500.css';
import '@fontsource/red-hat-display/700.css';
import '@fontsource/red-hat-display/900.css';
import '@fontsource/red-hat-text/400.css';
import '@fontsource/red-hat-text/500.css';
import '@fontsource/red-hat-text/700.css';
import '@fontsource/red-hat-mono/400.css';
import '@fontsource/red-hat-mono/500.css';
import Chrome from '@/components/chrome';
import './globals.css';

export const metadata: Metadata = {
  title: 'Lorong · cari kos lewat denah lorongnya',
  description:
    'Lorong menggambar daftar kos sebagai denah satu lorong: tiap kamar membawa sewa bulanan, jarak, fasilitas, dan kontak pemilik.',
  openGraph: {
    title: 'Lorong',
    description: 'Sepuluh kamar, satu lorong. Buka kamar yang cocok.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#b5532f',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#main">
          Lewati ke denah
        </a>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
