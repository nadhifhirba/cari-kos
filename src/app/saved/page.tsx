'use client';

import Link from 'next/link';
import { useState } from 'react';
import RoomDrawing, { roomSize } from '@/components/room-drawing';
import { IconArrow, IconHeart } from '@/components/icons';
import {
  fitOf,
  fitWord,
  formatCurrency,
  formatDistance,
  formatMetre,
  pricePerYear,
  rentShare,
  shareText,
  roomNumber
} from '@/lib/format';
import { type Kos, useKosStore } from '@/lib/store';
import { Mark } from '@/components/logo';

type Row = {
  label: string;
  cell: (item: Kos) => string;
  best?: (items: Kos[]) => string | null;
  bestWord?: string;
};

const pickBest = (items: Kos[], score: (item: Kos) => number) => {
  if (items.length < 2) return null;
  const sorted = [...items].sort((a, b) => score(a) - score(b));
  return score(sorted[0]) === score(sorted[1]) ? null : sorted[0].id;
};

const bath = (item: Kos) =>
  item.facilities.includes('Kamar mandi dalam') ? 'Dalam' : item.facilities.includes('Kamar mandi luar') ? 'Luar' : 'Tidak disebut';

const cooling = (item: Kos) => (item.facilities.includes('AC') ? 'AC' : item.facilities.includes('Kipas angin') ? 'Kipas angin' : 'Tidak disebut');

export default function SavedPage() {
  const kos = useKosStore((state) => state.kos);
  const savedIds = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const clearSaved = useKosStore((state) => state.clearSaved);
  const pay = useKosStore((state) => state.pay);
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
  const cheapest = savedKos.length ? Math.min(...savedKos.map((item) => item.price)) : 0;

  const rows: Row[] = [
    {
      label: 'Sewa per bulan',
      cell: (item) => formatCurrency(item.price),
      best: (items) => pickBest(items, (item) => item.price),
      bestWord: 'termurah'
    },
    {
      label: 'Selisih dari termurah',
      cell: (item) => (item.price === cheapest ? 'Rp 0' : `+${formatCurrency(item.price - cheapest)}`)
    },
    { label: 'Sewa per tahun', cell: (item) => formatCurrency(pricePerYear(item.price)) },
    ...(pay
      ? [
          {
            label: 'Bagian gajimu',
            cell: (item: Kos) => {
              const share = rentShare(item.price, pay);
              return `${shareText(share)}%, ${fitWord[fitOf(share)]}`;
            }
          }
        ]
      : []),
    {
      label: 'Ukuran kamar',
      cell: (item) => {
        const size = roomSize(item.id);
        return `${formatMetre(size.w)} × ${formatMetre(size.d)} m, ${formatMetre(size.area)} m²`;
      },
      best: (items) => pickBest(items, (item) => -roomSize(item.id).area),
      bestWord: 'terluas'
    },
    {
      label: 'Sewa per m²',
      cell: (item) => formatCurrency(Math.round(item.price / roomSize(item.id).area / 1000) * 1000),
      best: (items) => pickBest(items, (item) => item.price / roomSize(item.id).area),
      bestWord: 'paling hemat'
    },
    { label: 'Kamar mandi', cell: bath },
    { label: 'Pendingin', cell: cooling },
    {
      label: 'Jarak ke stasiun',
      cell: (item) => formatDistance(item.distance_km),
      best: (items) => pickBest(items, (item) => item.distance_km),
      bestWord: 'terdekat'
    }
  ];

  return (
    <div className="sheet">
      <h1 className="display-md">Simpanan</h1>
      <p className="lede">Kos yang kamu tandai, berdampingan per harga dan kamar.</p>

      <section aria-live="polite">
        <div className="results-head">
          <h2 className="h-mid">
            <span className="num">{savedKos.length}</span> kos
          </h2>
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
            <Mark className="empty-mark" />
            <p className="h-mid">Belum ada kos yang ditandai</p>
            <p className="body-copy">
              Dari denah, pilih satu pintu lalu tekan Simpan. Kosnya muncul di sini berdampingan dengan harga dan
              ukuran kamarnya.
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
                  className="btn btn-line icon-btn"
                  aria-label={`Hapus ${item.name} dari simpanan`}
                  onClick={() => release(item.id)}
                >
                  <IconHeart filled />
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {savedKos.length > 0 ? (
        <section className="block compare" aria-labelledby="banding-judul">
          <h2 className="h-sec" id="banding-judul">
            {savedKos.length === 1 ? 'Rincian kamar' : 'Harga dan kamar berdampingan'}
          </h2>
          {savedKos.length === 1 ? (
            <>
              <div className="solo">
                <figure className="figure solo-plan">
                  <RoomDrawing kode={savedKos[0].id} facilities={savedKos[0].facilities} label={`Denah kamar ${savedKos[0].name}`} />
                  <figcaption>
                    Kos {roomNumber(kos.indexOf(savedKos[0]))} · {savedKos[0].name}
                  </figcaption>
                </figure>
                <dl className="spec-list">
                  {rows.filter((row) => row.label !== 'Selisih dari termurah').map((row) => (
                    <div className="spec-row" key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.cell(savedKos[0])}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="body-copy">
                Simpan satu kos lagi dari denah, lalu keduanya tampil berdampingan dengan selisih harga dan ukuran
                kamarnya.{' '}
                <Link href="/" className="btn-text-link">
                  Buka denah
                </Link>
              </p>
            </>
          ) : (
            <div className="compare-scroll" role="region" aria-labelledby="banding-judul" tabIndex={0}>
              <table className="compare-table">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Rincian</span>
                    </th>
                    {savedKos.map((item) => (
                      <th scope="col" key={item.id}>
                        <span className="compare-no fig">Kos {roomNumber(kos.indexOf(item))}</span>
                        <span className="compare-name">{item.name}</span>
                        <RoomDrawing kode={item.id} facilities={item.facilities} label={`Denah kamar ${item.name}`} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const bestId = row.best ? row.best(savedKos) : null;
                    return (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        {savedKos.map((item) => (
                          <td key={item.id} data-best={bestId === item.id}>
                            {row.cell(item)}
                            {bestId === item.id && row.bestWord ? <span className="compare-best">{row.bestWord}</span> : null}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="field-msg">Ukuran kamar perkiraan dari denah, cek langsung saat survei.</p>
        </section>
      ) : null}

      <section className="block">
        <h2 className="h-sec">Sebelum menghubungi pemilik</h2>
        <p className="body-copy">
          Tanyakan masa sewa minimum, aturan tamu, dan apakah listrik dihitung terpisah. Harga di denah adalah
          sewa per bulan per 10 Des 2026, jadi konfirmasi angka terakhir lewat pesan.
        </p>
        <div className="actions">
          <Link className="btn btn-line" href="/filter">
            Filter kos
          </Link>
        </div>
      </section>

      {savedKos.length > 0 ? (
        <div className="clear-row">
          {confirming ? (
            <div className="confirm" role="alertdialog" aria-label="Konfirmasi kosongkan simpanan">
              <span>
                Hapus <span className="num">{savedKos.length}</span> kos dari simpanan?
              </span>
              <button type="button" className="btn btn-danger-fill" onClick={clearAll}>
                Ya, hapus semua
              </button>
              <button type="button" className="btn btn-line" onClick={() => setConfirming(false)}>
                Tidak jadi
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-text btn-quiet" onClick={() => setConfirming(true)}>
              Kosongkan simpanan
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
