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

export const metadata = {
  title: 'CARI_KOS — Premium Boarding House Finder',
  description: 'Find your perfect kos with style. Swipe through curated Jakarta listings.',
  openGraph: {
    title: 'CARI_KOS',
    description: 'Premium boarding house discovery, one swipe at a time.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${playfair.variable} ${inter.variable} bg-[#0D0C0A] text-[#F5F0E8] antialiased`}>
        <div className="app-container">{children}</div>
      </body>
    </html>
  );
}
