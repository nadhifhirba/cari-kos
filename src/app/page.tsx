'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { DoorSwing, IconArrow, IconHeart, IconStar } from '@/components/icons';
import { formatCurrency, formatDistance } from '@/lib/format';
import { Kos, kosTypeLabel, useKosStore } from '@/lib/store';

const SWIPE_LIMIT = 96;

function roomNumber(index: number) {
  return String(index + 1).padStart(2, '0');
}

type DragState = { dx: number; active: boolean };

const idleDrag: DragState = { dx: 0, active: false };

export default function HomePage() {
  const kosList = useKosStore((state) => state.kos);
  const saved = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);

  const [activeId, setActiveId] = useState<string | null>(kosList[0]?.id ?? null);
  const [seen, setSeen] = useState<string[]>([]);
  const [drag, setDrag] = useState<DragState>(idleDrag);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const openRooms = useMemo(
    () => kosList.filter((item) => !seen.includes(item.id) && !saved.includes(item.id)),
    [kosList, seen, saved]
  );

  const active = kosList.find((item) => item.id === activeId) ?? openRooms[0] ?? null;
  const activeIndex = active ? kosList.findIndex((item) => item.id === active.id) : -1;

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
          Sepuluh pintu, satu lorong. Harga tertera di pintu; buka untuk lihat kamar.
        </p>
        <div className="intro-foot">
          <p className="count">
            <span className="count-figure">{String(openRooms.length).padStart(2, '0')}</span>
            <span className="count-label">kamar kosong dari {kosList.length}</span>
          </p>
          <ul className="legend" aria-label="Keterangan denah">
            <li>
              <span className="swatch" data-kind="free" aria-hidden="true" />
              Kosong
            </li>
            <li>
              <span className="swatch" data-kind="picked" aria-hidden="true" />
              Sedang dibuka
            </li>
            <li>
              <span className="swatch" data-kind="seen" aria-hidden="true" />
              Sudah dilihat
            </li>
          </ul>
        </div>
      </section>

      <div className="plan-layout">
        <section className="plan-panel" aria-label="Denah Lorong B">
          <div className="plan-rail" aria-hidden="true">
            <span className="rail-tick" />
            <span className="rail-line" />
            <span className="rail-tick" />
            <span className="rail-tick" />
            <span className="rail-line" />
            <span className="rail-tick" />
            <span className="rail-label">15,0 m</span>
          </div>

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
                  onPick={setActiveId}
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
                  onPick={setActiveId}
                />
              ))}
            </div>
          </div>

          <div className="plan-foot">
            <p className="plan-note mono">Skala 1:100 · denah contoh, bukan gambar kerja</p>
            <div className="scale-bar" aria-hidden="true">
              <svg viewBox="0 0 72 12" width="72" height="12">
                <line x1="0" y1="6" x2="72" y2="6" />
                <line x1="0" y1="0" x2="0" y2="12" />
                <line x1="36" y1="3" x2="36" y2="12" />
                <line x1="72" y1="0" x2="72" y2="12" />
              </svg>
              <span className="mono">0</span>
              <span className="mono">5 m</span>
            </div>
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
                <span className="mono">Kamar {roomNumber(activeIndex)}</span>
                <span className="mono">{kosTypeLabel[active.type]}</span>
                <span className="mono sheet-rating">
                  <IconStar /> {active.rating.toFixed(1).replace('.', ',')}
                </span>
              </div>

              <h2 className="sheet-name">{active.name}</h2>

              <p className="sheet-price">
                {formatCurrency(active.price)}
                <span className="unit">/ bulan</span>
              </p>

              <p className="sheet-address">{active.address}</p>
              <p className="sheet-distance mono">{formatDistance(active.distance_km)} dari titik acuan</p>

              <ul className="tags" aria-label="Fasilitas">
                {active.facilities.slice(0, 4).map((facility) => (
                  <li key={facility} className="tag">
                    {facility}
                  </li>
                ))}
              </ul>

              <div className="sheet-actions">
                <button
                  type="button"
                  className="btn btn-ink"
                  aria-pressed={saved.includes(active.id)}
                  onClick={() => save(active.id)}
                >
                  <IconHeart filled={saved.includes(active.id)} />
                  {saved.includes(active.id) ? 'Tersimpan' : 'Simpan'}
                </button>
                <button type="button" className="btn btn-line" onClick={() => skip(active.id)}>
                  Lewati
                </button>
                <Link className="btn btn-quiet" href={`/detail/${active.id}`}>
                  Detail kamar <IconArrow />
                </Link>
              </div>

              <p className="sheet-hint mono">Geser kartu ke kiri untuk lewati, ke kanan untuk simpan.</p>
            </>
          ) : (
            <div className="sheet-empty">
              <h2 className="sheet-name">Semua pintu sudah dibuka</h2>
              <p className="sheet-address">
                Sepuluh kamar sudah kamu lihat atau simpan. Buka ulang denah untuk memeriksa lagi.
              </p>
              <div className="sheet-actions">
                <button type="button" className="btn btn-ink" onClick={resetPlan}>
                  Buka ulang denah
                </button>
                <Link className="btn btn-quiet" href="/saved">
                  Lihat simpanan <IconArrow />
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>

      <section className="afterword">
        <h2 className="section-head">Cara baca denah</h2>
        <ul className="note-list">
          <li>Kotak adalah kamar, garis lengkung di sisi lorong adalah daun pintu.</li>
          <li>Kamar yang kamu buka berubah warna; kamar yang dilewati jadi abu-abu.</li>
          <li>Harga di pintu adalah sewa bulanan; konfirmasi biaya lain ke pemilik.</li>
        </ul>
        <div className="afterword-links">
          <Link className="btn btn-line" href="/filter">
            Saring berdasarkan harga dan fasilitas
          </Link>
          <Link className="btn btn-line" href="/saved">
            Kamar yang sudah disimpan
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
      aria-label={`Kamar ${roomNumber(index)}, ${item.name}, ${formatCurrency(item.price)}, ${
        state === 'saved' ? 'tersimpan' : state === 'seen' ? 'sudah dilihat' : 'kosong'
      }`}
      onClick={() => onPick(item.id)}
    >
      <span className="door-top">
        <span className="door-no mono">{roomNumber(index)}</span>
        <span className="door-state mono">
          {state === 'saved' ? 'Tersimpan' : state === 'seen' ? 'Dilihat' : 'Kosong'}
        </span>
      </span>
      <span className="door-name">{item.name}</span>
      <span className="door-rent mono">{formatCurrency(item.price)}</span>
      <DoorSwing open={selected} side={side} />
    </button>
  );
}
