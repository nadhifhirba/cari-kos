'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { IconHeart, IconPlan, IconSliders } from '@/components/icons';
import { Mark, Wordmark } from '@/components/logo';
import { activeFilterCount, useFilterStore, useKosStore } from '@/lib/store';

const links = [
  { href: '/', label: 'Denah', Icon: IconPlan },
  { href: '/filter', label: 'Filter', Icon: IconSliders },
  { href: '/saved', label: 'Simpanan', Icon: IconHeart },
];

export default function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const savedCount = useKosStore((state) => state.saved.length);
  const filterCount = useFilterStore(activeFilterCount);

  useEffect(() => {
    useKosStore.persist.rehydrate();
    const onStorage = (event: StorageEvent) => {
      if (event.key === useKosStore.persist.getOptions().name) useKosStore.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <>
      <header className="strip">
        <Link href="/" className="wordmark" aria-label="Lorong, ke denah">
          <Mark />
          <Wordmark />
        </Link>
        <nav className="dock" aria-label="Halaman utama" data-detail={pathname.startsWith('/detail')}>
          {links.map(({ href, label, Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
                <Icon />
                {label}
                {href === '/filter' && filterCount > 0 ? (
                  <span className="dock-count dock-count--line num" aria-label={`${filterCount} syarat aktif`}>
                    {filterCount}
                  </span>
                ) : null}
                {href === '/saved' && savedCount > 0 ? (
                  <span className="dock-count num" aria-label={`${savedCount} tersimpan`}>
                    {savedCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
