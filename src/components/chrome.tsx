'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useKosStore } from '@/lib/store';

const links = [
  { href: '/', label: 'Denah' },
  { href: '/filter', label: 'Filter' },
  { href: '/saved', label: 'Simpanan' },
];

export default function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const savedCount = useKosStore((state) => state.saved.length);

  return (
    <>
      <header className="strip">
        <Link href="/" className="wordmark">
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
            <path d="M2 18V2" />
            <path d="M2 18A16 16 0 0 1 18 2" />
          </svg>
          Lorong
        </Link>
        <p className="strip-date fig">Kamis 10 Des 2026 · pekan 50</p>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <nav className="dock" aria-label="Halaman utama">
        {links.map((link) => {
          const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
          return (
            <Link key={link.href} href={link.href} aria-current={active ? 'page' : undefined}>
              {link.label}
              {link.href === '/saved' && savedCount > 0 ? <span className="dock-count fig">{savedCount}</span> : null}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
