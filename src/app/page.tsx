'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DoorSwing, IconArrow, IconChat, IconHeart, IconStar } from '@/components/icons';
import { formatCurrency, formatDistance, formatRating, roomNumber, roomPhoto, waLink } from '@/lib/format';
import { Kos, kosTypeLabel, useKosStore } from '@/lib/store';

type SortKey = 'harga' | 'jarak';

export default function HomePage() {
  const kosList = useKosStore((state) => state.kos);
  const saved = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);

  const [activeId, setActiveId] = useState<string>(kosList[0].id);
  const [sortBy, setSortBy] = useState<SortKey>('harga');

  const active = kosList.find((item) => item.id === activeId) ?? kosList[0];
  const activeIndex = kosList.indexOf(active);
  const isSaved = saved.includes(active.id);

  const sorted = useMemo(
    () => [...kosList].sort((a, b) => (sortBy === 'harga' ? a.price - b.price : a.distance_km - b.distance_km)),
    [kosList, sortBy]
  );
  const cheapest = Math.min(...kosList.map((item) => item.price));
  const priciest = Math.max(...kosList.map((item) => item.price));

  const renderDoors = (from: number, to: number, row: 'top' | 'bottom') =>
    kosList.slice(from, to).map((item, i) => (
      <Door
        key={item.id}
        item={item}
        index={from + i}
        row={row}
        selected={active.id === item.id}
        saved={saved.includes(item.id)}
        onPick={setActiveId}
      />
    ));

  return (
    <>
      <div className="field">
        <section className="plan" aria-label="Denah Lorong">
          <div className="hall-copy">
            <h1 className="title">Lorong</h1>
            <p className="stat">
              <span className="num">{kosList.length}</span> pintu kos, sewa {formatCurrency(cheapest)} sampai {formatCurrency(priciest)}{' '}
              per bulan.
            </p>
            <p className="stat-hint">Ketuk pintu untuk membuka kosnya.</p>
          </div>
          <div className="doors doors-top">{renderDoors(0, 5, 'top')}</div>
          <div className="doors doors-bottom">{renderDoors(5, 10, 'bottom')}</div>
        </section>

        <aside className="slip" aria-label="Kos yang sedang dibuka" aria-live="polite">
          <img className="slip-photo" src={roomPhoto(activeIndex)} alt="" width={160} height={120} />
          <div className="slip-main">
            <p className="slip-key">
              Kos {roomNumber(activeIndex)} · {kosTypeLabel[active.type]} · <IconStar />{' '}
              <span className="num">{formatRating(active.rating)}</span>
            </p>
            <h2 className="slip-name">{active.name}</h2>
            <p className="slip-meta">
              {active.address}. <span className="num">{formatDistance(active.distance_km)}</span> dari stasiun terdekat.
            </p>
            <ul className="tags" aria-label="Fasilitas">
              {active.facilities.map((facility) => (
                <li key={facility} className="tag">
                  {facility}
                </li>
              ))}
            </ul>
          </div>
          <div className="slip-side">
            <p className="slip-price">
              <span className="fig">{formatCurrency(active.price)}</span>
              <span className="slip-unit">per bulan</span>
            </p>
            <div className="slip-actions">
              <a className="btn btn-fill" href={waLink(active.contact, active.name)} target="_blank" rel="noreferrer">
                <IconChat /> Hubungi
              </a>
              <Link className="btn btn-line" href={`/detail/${active.id}`}>
                Detail <IconArrow />
              </Link>
              <button
                type="button"
                className="btn btn-line btn-save"
                aria-pressed={isSaved}
                onClick={() => toggleSaved(active.id)}
              >
                <IconHeart filled={isSaved} />
                {isSaved ? 'Tersimpan' : 'Simpan'}
              </button>
            </div>
          </div>
        </aside>
      </div>

      <div className="quick">
        <div className="quick-text">
          <span className="quick-name">{active.name}</span>
          <span className="quick-price fig">{formatCurrency(active.price)}</span>
        </div>
        <a className="btn btn-fill" href={waLink(active.contact, active.name)} target="_blank" rel="noreferrer">
          <IconChat /> Hubungi
        </a>
      </div>

      <section className="roster" aria-label="Daftar kos">
        <div className="roster-head">
          <h2 className="h-mid">Semua kos</h2>
          <div className="seg" role="group" aria-label="Urutkan daftar">
            {(['harga', 'jarak'] as const).map((option) => (
              <button
                type="button"
                key={option}
                className="seg-btn"
                aria-pressed={sortBy === option}
                onClick={() => setSortBy(option)}
              >
                {option === 'harga' ? 'Termurah' : 'Terdekat ke stasiun'}
              </button>
            ))}
          </div>
        </div>
        <ol className="index">
          {sorted.map((item) => (
            <li key={item.id}>
              <Link className="index-row" href={`/detail/${item.id}`} data-current={active.id === item.id}>
                <span className="index-no fig">{roomNumber(kosList.indexOf(item))}</span>
                <span className="index-main">
                  <span className="index-name">{item.name}</span>
                  <span className="index-meta">
                    {kosTypeLabel[item.type]} · <span className="num">{formatDistance(item.distance_km)}</span> ke stasiun
                  </span>
                </span>
                <span className="index-rent fig">{formatCurrency(item.price)}</span>
                <IconArrow className="index-go" />
              </Link>
            </li>
          ))}
        </ol>
        <p className="roster-note">Harga dan kontak per 10 Des 2026, data contoh.</p>
      </section>
    </>
  );
}

type DoorProps = {
  item: Kos;
  index: number;
  row: 'top' | 'bottom';
  selected: boolean;
  saved: boolean;
  onPick: (id: string) => void;
};

function Door({ item, index, row, selected, saved, onPick }: DoorProps) {
  return (
    <button
      type="button"
      className="door"
      data-row={row}
      data-selected={selected}
      data-saved={saved}
      aria-pressed={selected}
      aria-label={`Kos ${roomNumber(index)}, ${item.name}, ${kosTypeLabel[item.type]}, ${formatDistance(item.distance_km)}, ${formatCurrency(item.price)} per bulan${saved ? ', tersimpan' : ''}`}
      onClick={() => onPick(item.id)}
    >
      <span className="door-no fig">
        Kos {roomNumber(index)}
        {saved ? <IconHeart filled className="door-heart" /> : null}
      </span>
      <span className="door-name">{item.name}</span>
      <span className="door-meta">
        {kosTypeLabel[item.type]} · <span className="num">{formatDistance(item.distance_km)}</span>
      </span>
      <span className="door-rent fig">{formatCurrency(item.price)}</span>
      <DoorSwing open={selected} />
    </button>
  );
}
