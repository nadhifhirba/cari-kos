'use client';

import Link from 'next/link';
import { IconArrow, IconBack, IconHeart } from '@/components/icons';
import { useKosStore } from '@/lib/store';
import { formatCurrency, formatDistance } from '@/lib/format';

export default function SavedPage() {
  const kos = useKosStore((state) => state.kos);
  const savedIds = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const clearSaved = useKosStore((state) => state.clearSaved);
  const savedKos = kos.filter((item) => savedIds.includes(item.id));

  return (
    <>
      <section className="page-head">
        <Link href="/" className="back-link">
          <IconBack /> Denah
        </Link>
        <h1 className="display-sm">Kamar tersimpan</h1>
        <p className="lede">
          Pintu yang kamu tandai, tersusun supaya mudah dibandingkan.
        </p>
      </section>

      <section className="results paper" aria-live="polite">
        <div className="results-head">
          <h2 className="section-head">
            <span className="count-figure">{String(savedKos.length).padStart(2, '0')}</span> kamar
          </h2>
          {savedKos.length > 0 ? (
            <button type="button" className="text-btn" onClick={clearSaved}>
              Kosongkan daftar
            </button>
          ) : (
            <span>daftar kosong</span>
          )}
        </div>

        {savedKos.length === 0 ? (
          <div className="empty">
            <p className="empty-title">Belum ada pintu yang ditandai</p>
            <p className="body-copy">
              Dari denah, buka satu pintu lalu tekan Simpan. Kamarnya muncul di sini supaya mudah
              dibandingkan sebelum menghubungi pemilik.
            </p>
            <Link href="/" className="btn btn-line">
              Kembali ke denah
            </Link>
          </div>
        ) : (
          <ol className="index">
            {savedKos.map((item) => {
              const number = String(kos.indexOf(item) + 1).padStart(2, '0');
              return (
                <li key={item.id}>
                  <div className="index-row index-row--saved">
                    <span className="index-no">{number}</span>
                    <span className="index-main">
                      <Link className="index-name" href={`/detail/${item.id}`}>
                        {item.name}
                      </Link>
                      <span className="index-meta">
                        {formatCurrency(item.price)} · {formatDistance(item.distance_km)}
                      </span>
                      <span className="index-address">{item.address}</span>
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Lepas ${item.name} dari simpanan`}
                      onClick={() => toggleSaved(item.id)}
                    >
                      <IconHeart filled />
                    </button>
                    <Link className="index-go" href={`/detail/${item.id}`} aria-label={`Buka ${item.name}`}>
                      <IconArrow />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="afterword">
        <h2 className="section-head">Sebelum menghubungi pemilik</h2>
        <p className="body-copy">
          Tanyakan masa sewa minimum, aturan tamu, dan apakah listrik dihitung terpisah. Harga di
          denah adalah sewa bulanan per 9 Des 2026, jadi selalu konfirmasi angka terakhir lewat pesan.
        </p>
        <div className="afterword-links">
          <Link className="btn btn-line" href="/filter">
            Filter kamar lain
          </Link>
        </div>
      </section>
    </>
  );
}
