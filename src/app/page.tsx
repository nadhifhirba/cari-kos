'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { DoorSwing, IconArrow, IconHeart, IconStar } from '@/components/icons';
import { formatCurrency, formatDistance, formatShort } from '@/lib/format';
import { Kos, kosTypeLabel, useKosStore } from '@/lib/store';

const SWIPE_LIMIT = 96;

function roomNumber(index: number) {
  return String(index + 1).padStart(2, '0');
}

type SortKey = 'harga' | 'jarak';

type DragState = { dx: number; active: boolean };

const idleDrag: DragState = { dx: 0, active: false };

export default function HomePage() {
  const kosList = useKosStore((state) => state.kos);
  const saved = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);

  const [activeId, setActiveId] = useState<string | null>(kosList[0]?.id ?? null);
  const [seen, setSeen] = useState<string[]>([]);
  const [drag, setDrag] = useState<DragState>(idleDrag);
  const [sortBy, setSortBy] = useState<SortKey>('harga');
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const openRooms = useMemo(
    () => kosList.filter((item) => !seen.includes(item.id) && !saved.includes(item.id)),
    [kosList, seen, saved]
  );

  const active = kosList.find((item) => item.id === activeId) ?? openRooms[0] ?? null;
  const activeIndex = active ? kosList.findIndex((item) => item.id === active.id) : -1;

  const pick = (id: string) => {
    if (activeId && activeId !== id) {
      setSeen((current) => (current.includes(activeId) ? current : [...current, activeId]));
    }
    setActiveId(id);
  };

  const sorted = useMemo(
    () =>
      [...kosList].sort((a, b) =>
        sortBy === 'harga' ? a.price - b.price : a.distance_km - b.distance_km
      ),
    [kosList, sortBy]
  );
  const cheapest = Math.min(...kosList.map((item) => item.price));
  const priciest = Math.max(...kosList.map((item) => item.price));

  const advance = (fromId: string) => {
    const from = kosList.findIndex((item) => item.id === fromId);
    const pool = kosList.filter(
      (item) => item.id !== fromId && !seen.includes(item.id) && !saved.includes(item.id)
    );
    const next = pool.find((item) => kosList.indexOf(item) > from) ?? pool[0];
    setActiveId(next ? next.id : null);
  };

  const skip = (id: string) => {
    setSeen((current) => (current.includes(id) ? current : [...current, id]));
    advance(id);
    setDrag(idleDrag);
  };

  const save = (id: string) => {
    toggleSaved(id);
    setDrag(idleDrag);
  };

  const resetPlan = () => {
    setSeen([]);
    setActiveId(kosList[0]?.id ?? null);
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'touch' || !active) return;
    startRef.current = { x: event.clientX, y: event.clientY };
    setDrag({ dx: 0, active: true });
  };

  const onPointerMove = (event: ReactPointerEvent) => {
    if (!startRef.current) return;
    const dx = event.clientX - startRef.current.x;
    setDrag({ dx, active: true });
  };

  const onPointerUp = () => {
    if (!startRef.current || !active) {
      startRef.current = null;
      setDrag(idleDrag);
      return;
    }
    const { dx } = drag;
    startRef.current = null;
    if (dx > SWIPE_LIMIT) save(active.id);
    else if (dx < -SWIPE_LIMIT) skip(active.id);
    else setDrag(idleDrag);
  };

  return (
    <>
      <section className="intro">
        <h1 className="display">Lorong B</h1>
        <p className="lede">
          Sepuluh pintu, satu lorong. Sewa tertera di pintu; ketuk untuk membukanya.
        </p>
        <div className="intro-foot">
          <p className="count">
            <span className="count-figure">{kosList.length}</span>
            <span className="count-label">
              pintu · {formatShort(cheapest)} sampai {formatShort(priciest)} per bulan
            </span>
          </p>
          <ul className="legend" aria-label="Keterangan denah">
            <li>
              <span className="swatch" data-kind="picked" aria-hidden="true" />
              Sedang dibuka
            </li>
            <li>
              <span className="swatch" data-kind="seen" aria-hidden="true" />
              Sudah dilihat
            </li>
            <li>
              <span className="swatch" data-kind="saved" aria-hidden="true" />
              Tersimpan
            </li>
          </ul>
        </div>
      </section>

      <div className="plan-layout">
        <section className="plan-panel" aria-label="Denah Lorong B">
          <div className="plan">
            <div className="col">
              {kosList.slice(0, 5).map((item, index) => (
                <Door
                  key={item.id}
                  item={item}
                  index={index}
                  side="l"
                  selected={active?.id === item.id}
                  state={saved.includes(item.id) ? 'saved' : seen.includes(item.id) ? 'seen' : 'free'}
                  onPick={pick}
                />
              ))}
            </div>

            <div className="corridor">
              <span className="corridor-label">Lorong B</span>
              <span className="corridor-line" aria-hidden="true" />
            </div>

            <div className="col">
              {kosList.slice(5, 10).map((item, index) => (
                <Door
                  key={item.id}
                  item={item}
                  index={index + 5}
                  side="r"
                  selected={active?.id === item.id}
                  state={saved.includes(item.id) ? 'saved' : seen.includes(item.id) ? 'seen' : 'free'}
                  onPick={pick}
                />
              ))}
            </div>
          </div>

          <div className="plan-foot" aria-hidden="true">
            <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="dim-line">
              <line x1="0" y1="6" x2="100" y2="6" vectorEffect="non-scaling-stroke" />
              <line x1="0" y1="0" x2="0" y2="12" vectorEffect="non-scaling-stroke" />
              <line x1="100" y1="0" x2="100" y2="12" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="dim-text">15,0 m</span>
          </div>
        </section>

        <aside
          className="sheet"
          data-drag={drag.dx > 40 ? 'save' : drag.dx < -40 ? 'skip' : 'idle'}
          style={drag.active ? { transform: `translate3d(${drag.dx * 0.4}px, 0, 0)` } : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            startRef.current = null;
            setDrag(idleDrag);
          }}
          aria-label="Kamar yang sedang dibuka"
        >
          {active ? (
            <>
              <div className="sheet-key">
                <span className="dim-text">Kamar {roomNumber(activeIndex)}</span>
                <span>{kosTypeLabel[active.type]}</span>
                <span className="sheet-rating">
                  <IconStar /> {active.rating.toFixed(1).replace('.', ',')}
                </span>
              </div>

              <h2 className="sheet-name">{active.name}</h2>

              <p className="sheet-price">
                {formatCurrency(active.price)}
                <span className="unit">/ bulan</span>
              </p>

              <p className="sheet-address">{active.address}</p>
              <p className="sheet-distance">{formatDistance(active.distance_km)} dari stasiun terdekat</p>
              <p className="sheet-desc">{active.description}</p>

              <ul className="tags" aria-label="Fasilitas">
                {active.facilities.map((facility) => (
                  <li key={facility} className="tag">
                    {facility}
                  </li>
                ))}
              </ul>

              <div className="sheet-actions">
                <Link className="btn btn-primary" href={`/detail/${active.id}`}>
                  Detail kamar <IconArrow />
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost"
                  aria-pressed={saved.includes(active.id)}
                  onClick={() => save(active.id)}
                >
                  <IconHeart filled={saved.includes(active.id)} />
                  {saved.includes(active.id) ? 'Tersimpan' : 'Simpan'}
                </button>
              </div>

              <p className="sheet-hint">Geser kartu ke kanan untuk simpan, ke kiri untuk pindah ke pintu berikutnya.</p>
            </>
          ) : (
            <div className="sheet-empty">
              <h2 className="sheet-name">Semua pintu sudah dibuka</h2>
              <p className="sheet-address">
                Sepuluh kamar sudah kamu lihat atau simpan. Buka ulang denah untuk memeriksa lagi.
              </p>
              <div className="sheet-actions">
                <button type="button" className="btn btn-primary" onClick={resetPlan}>
                  Buka ulang denah
                </button>
                <Link className="btn btn-ghost" href="/saved">
                  Lihat simpanan <IconArrow />
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>

      <section className="roster" aria-label="Daftar kamar">
        <div className="roster-head">
          <h2 className="section-head">Semua kamar</h2>
          <div className="seg" role="group" aria-label="Urutkan daftar">
            {(['harga', 'jarak'] as const).map((option) => (
              <button
                type="button"
                key={option}
                className="seg-btn"
                data-active={sortBy === option}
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
              <Link
                className="index-row"
                href={`/detail/${item.id}`}
                data-current={active?.id === item.id}
              >
                <span className="index-no">{roomNumber(kosList.indexOf(item))}</span>
                <span className="index-main">
                  <span className="index-name">{item.name}</span>
                  <span className="index-meta">
                    {kosTypeLabel[item.type]} · {formatDistance(item.distance_km)}
                  </span>
                </span>
                <span className="index-rent">{formatCurrency(item.price)}</span>
                <span className="index-go" aria-hidden="true">
                  <IconArrow />
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="afterword-links">
          <Link className="btn btn-ghost" href="/filter">
            Filter harga dan fasilitas
          </Link>
          <Link className="btn btn-ghost" href="/saved">
            Kamar tersimpan
          </Link>
        </div>
      </section>
    </>
  );
}

type DoorProps = {
  item: Kos;
  index: number;
  side: 'l' | 'r';
  selected: boolean;
  state: 'free' | 'saved' | 'seen';
  onPick: (id: string) => void;
};

function Door({ item, index, side, selected, state, onPick }: DoorProps) {
  return (
    <button
      type="button"
      className="door"
      data-side={side}
      data-state={state}
      data-selected={selected}
      aria-pressed={selected}
      aria-label={`Kamar ${roomNumber(index)}, ${item.name}, ${formatCurrency(item.price)} per bulan${
        state === 'saved' ? ', tersimpan' : state === 'seen' ? ', sudah dilihat' : ''
      }`}
      onClick={() => onPick(item.id)}
    >
      <span className="door-top">
        <span className="door-no">{roomNumber(index)}</span>
        {state === 'saved' ? <span className="door-state">Simpan</span> : null}
        {state === 'seen' ? <span className="door-state">Dilihat</span> : null}
      </span>
      <span className="door-name">{item.name}</span>
      <span className="door-rent">{formatShort(item.price)}</span>
      <DoorSwing open={selected} side={side} />
    </button>
  );
}
