'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useKosStore } from '@/lib/store';

const links = [
  { href: '/', label: 'Denah' },
  { href: '/filter', label: 'Filter' },
  { href: '/saved', label: 'Simpanan' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const savedCount = useKosStore((state) => state.saved.length);

  return (
    <header className="site-head">
      <div className="site-head-inner">
        <Link href="/" className="wordmark">
          <svg className="wordmark-door" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
            <path d="M2 18V2" />
            <path d="M2 18A16 16 0 0 1 18 2" />
          </svg>
          Lorong
        </Link>
        <nav className="site-nav" aria-label="Halaman utama">
          {links.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link"
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
                {link.href === '/saved' && savedCount > 0 ? (
                  <span className="nav-count">{savedCount}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
