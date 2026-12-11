'use client';

import Link from 'next/link';
import { useState } from 'react';
import { IconArrow, IconHeart } from '@/components/icons';
import { formatCurrency, formatDistance, roomNumber } from '@/lib/format';
import { useKosStore } from '@/lib/store';

export default function SavedPage() {
  const kos = useKosStore((state) => state.kos);
  const savedIds = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const clearSaved = useKosStore((state) => state.clearSaved);
  const savedKos = kos.filter((item) => savedIds.includes(item.id));

  const [confirming, setConfirming] = useState(false);
  const [removed, setRemoved] = useState<string[]>([]);

  const release = (id: string) => {
    toggleSaved(id);
    setRemoved((current) => [...current, id]);
  };

  const undo = () => {
    const last = removed[removed.length - 1];
    if (!last) return;
    toggleSaved(last);
    setRemoved((current) => current.slice(0, -1));
  };

  const clearAll = () => {
    clearSaved();
    setRemoved([]);
    setConfirming(false);
  };

  const lastRemoved = kos.find((item) => item.id === removed[removed.length - 1]);

  return (
    <div className="sheet">
      <h1 className="display-md">Simpanan</h1>
      <p className="lede">Kamar yang kamu tandai, tersusun supaya mudah dibandingkan.</p>

      <section aria-live="polite">
        <div className="results-head">
          <h2 className="h-mid">
            <span className="num">{savedKos.length}</span> kamar
          </h2>
          {savedKos.length > 0 && !confirming ? (
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
              Kosongkan simpanan
            </button>
          ) : null}
          {confirming ? (
            <div className="confirm" role="alertdialog" aria-label="Konfirmasi kosongkan simpanan">
              <span>
                Hapus <span className="num">{savedKos.length}</span> kamar dari simpanan?
              </span>
              <button type="button" className="btn btn-danger-fill" onClick={clearAll}>
                Ya, hapus semua
              </button>
              <button type="button" className="btn btn-text" onClick={() => setConfirming(false)}>
                Batal
              </button>
            </div>
          ) : null}
        </div>

        {lastRemoved ? (
          <p className="undo">
            {lastRemoved.name} dilepas dari simpanan.{' '}
            <button type="button" className="btn btn-text" onClick={undo}>
              Batalkan
            </button>
          </p>
        ) : null}

        {savedKos.length === 0 ? (
          <div className="empty">
            <p className="h-mid">Belum ada kamar yang ditandai</p>
            <p className="body-copy">
              Dari denah, pilih satu kamar lalu tekan Simpan. Kamarnya muncul di sini supaya mudah dibandingkan
              sebelum menghubungi pemilik.
            </p>
            <Link href="/" className="btn btn-fill">
              Buka denah <IconArrow />
            </Link>
          </div>
        ) : (
          <ol className="index">
            {savedKos.map((item) => (
              <li key={item.id} className="saved-row">
                <Link className="index-row" href={`/detail/${item.id}`}>
                  <span className="index-no fig">{roomNumber(kos.indexOf(item))}</span>
                  <span className="index-main">
                    <span className="index-name">{item.name}</span>
                    <span className="index-meta">
                      <span className="num">{formatDistance(item.distance_km)}</span> · {item.address}
                    </span>
                  </span>
                  <span className="index-rent fig">{formatCurrency(item.price)}</span>
                  <IconArrow className="index-go" />
                </Link>
                <button
                  type="button"
                  className="btn btn-danger icon-btn"
                  aria-label={`Lepas ${item.name} dari simpanan`}
                  onClick={() => release(item.id)}
                >
                  <IconHeart filled />
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="block">
        <h2 className="h-sec">Sebelum menghubungi pemilik</h2>
        <p className="body-copy">
          Tanyakan masa sewa minimum, aturan tamu, dan apakah listrik dihitung terpisah. Harga di denah adalah
          sewa per bulan per 10 Des 2026, jadi konfirmasi angka terakhir lewat pesan.
        </p>
        <div className="actions">
          <Link className="btn btn-line" href="/filter">
            Filter kamar
          </Link>
        </div>
      </section>
    </div>
  );
}
