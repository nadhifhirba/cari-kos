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
        <Link href="/" className="back-link mono">
          <IconBack /> Denah
        </Link>
        <h1 className="display-sm">Kamar tersimpan</h1>
        <p className="lede">
          Pintu yang kamu tandai, tersusun sebagai daftar kamar siap dibandingkan.
        </p>
      </section>

      <section className="results" aria-live="polite">
        <div className="results-head">
          <h2 className="section-head">
            <span className="count-figure">{String(savedKos.length).padStart(2, '0')}</span> kamar
          </h2>
          {savedKos.length > 0 ? (
            <button type="button" className="text-btn" onClick={clearSaved}>
              Kosongkan daftar
            </button>
          ) : (
            <span className="mono">daftar kosong</span>
          )}
        </div>

        {savedKos.length === 0 ? (
          <div className="empty">
            <p className="mono">Belum ada pintu yang ditandai</p>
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
                    <span className="index-no mono">{number}</span>
                    <span className="index-main">
                      <Link className="index-name" href={`/detail/${item.id}`}>
                        {item.name}
                      </Link>
                      <span className="index-meta mono">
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
          denah adalah sewa bulanan yang tercatat saat kamar terakhir diperbarui, jadi selalu
          konfirmasi angka terakhir lewat pesan.
        </p>
        <div className="afterword-links">
          <Link className="btn btn-line" href="/filter">
            Saring kamar lain
          </Link>
        </div>
      </section>
    </>
  );
}
