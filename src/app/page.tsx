'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DoorSwing, IconArrow, IconHeart, IconStar } from '@/components/icons';
import { formatCurrency, formatDistance, formatRating, formatShort, roomNumber } from '@/lib/format';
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
        <section className="plan" aria-label="Denah Lorong B">
          <h1 className="title">Lorong B</h1>
          <p className="stat">
            <span className="fig">{kosList.length}</span> kamar, {formatShort(cheapest)} sampai{' '}
            {formatShort(priciest)} per bulan
          </p>
          <div className="hatch" aria-hidden="true" />
          <div className="doors doors-top">{renderDoors(0, 5, 'top')}</div>
          <div className="doors doors-bottom">{renderDoors(5, 10, 'bottom')}</div>
        </section>

        <aside className="slip" aria-label="Kamar yang sedang dibuka" aria-live="polite">
          <p className="slip-no fig">{roomNumber(activeIndex)}</p>
          <div className="slip-main">
            <p className="slip-key">
              Kamar {roomNumber(activeIndex)} · {kosTypeLabel[active.type]} · <IconStar />{' '}
              <span className="fig">{formatRating(active.rating)}</span>
            </p>
            <h2 className="slip-name">{active.name}</h2>
            <p className="slip-meta">
              {active.address}. <span className="fig">{formatDistance(active.distance_km)}</span> dari stasiun
              terdekat.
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
              <Link className="btn btn-fill" href={`/detail/${active.id}`}>
                Detail kamar <IconArrow />
              </Link>
              <button
                type="button"
                className="btn btn-line"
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

      <section className="roster" aria-label="Daftar kamar">
        <div className="roster-head">
          <h2 className="h-mid">Semua kamar</h2>
          <div className="seg" role="group" aria-label="Urutkan daftar">
            {(['harga', 'jarak'] as const).map((option) => (
              <button
                type="button"
                key={option}
                className="seg-btn"
                aria-pressed={sortBy === option}
                onClick={() => setSortBy(option)}
              >
                {option === 'harga' ? 'Termurah' : 'Terdekat'}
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
                    {kosTypeLabel[item.type]} · <span className="fig">{formatDistance(item.distance_km)}</span>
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
      aria-label={`Kamar ${roomNumber(index)}, ${item.name}, ${formatCurrency(item.price)} per bulan${saved ? ', tersimpan' : ''}`}
      onClick={() => onPick(item.id)}
    >
      <span className="door-no fig">
        {roomNumber(index)}
        {saved ? ' · simpan' : ''}
      </span>
      <span className="door-name">{item.name}</span>
      <span className="door-rent fig">{formatShort(item.price)}</span>
      <DoorSwing open={selected} />
    </button>
  );
}
