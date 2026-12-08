"use client";

import Link from 'next/link';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useMemo, useRef, useState } from 'react';
import { Heart, Info, RotateCcw, Sparkles, X, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatCurrency, formatDistance } from '@/lib/format';
import { Kos, kosTypeLabel, useKosStore } from '@/lib/store';
import { IconStar } from '@/components/icons';

const SWIPE_LIMIT = 110;

type SwipeState = {
  x: number; y: number; rot: number; dragging: boolean; direction: 'left' | 'right' | null;
};

const initialSwipe: SwipeState = { x: 0, y: 0, rot: 0, dragging: false, direction: null };

function makeTransform(index: number, swipe: SwipeState) {
  const offset = Math.min(index, 2);
  const x = index === 0 ? swipe.x : 0;
  const y = index === 0 ? swipe.y : offset * 10;
  const rot = index === 0 ? swipe.rot : offset * -1.2;
  const scale = index === 0 ? 1 : 1 - offset * 0.05;
  return {
    transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`,
    opacity: index === 0 ? 1 : Math.max(0.4, 1 - offset * 0.15),
  };
}

function KosPhoto({ kos }: { kos: Kos }) {
  return (
    <div
      className="kos-media"
      style={{
        backgroundImage: kos.photos[0] ? `url(${kos.photos[0]})` : undefined,
        backgroundColor: kos.photos[0] ? undefined : '#1F1C18',
      }}
    >
      <div className="kos-overlay">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
            <Sparkles size={12} /> {kosTypeLabel[kos.type]}
          </span>
          <h2 className="kos-name">{kos.name}</h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#B8860B]/40 bg-black/50 px-3 py-1.5 text-xs font-bold text-[#D4A853] backdrop-blur-md">
          <IconStar className="star-chip" /> {kos.rating.toFixed(1)}
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const kosList = useKosStore((state) => state.kos);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const saved = useKosStore((state) => state.saved);
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipe, setSwipe] = useState<SwipeState>(initialSwipe);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const visibleKos = useMemo(() => {
    const notSeen = kosList.filter((k) => !saved.includes(k.id));
    return notSeen.slice(activeIndex, activeIndex + 3);
  }, [kosList, saved, activeIndex]);

  const currentKos = visibleKos[0];
  const remaining = kosList.filter((k) => !saved.includes(k.id)).length - activeIndex;

  const handlePointerDown = (e: ReactPointerEvent) => {
    startRef.current = { x: e.clientX, y: e.clientY };
    setSwipe((s) => ({ ...s, dragging: true }));
  };

  const handlePointerMove = (e: ReactPointerEvent) => {
    if (!startRef.current || !currentKos) return;
    const x = e.clientX - startRef.current.x;
    const y = e.clientY - startRef.current.y;
    const rot = x * 0.05;
    let direction: 'left' | 'right' | null = null;
    if (x > SWIPE_LIMIT) direction = 'right';
    else if (x < -SWIPE_LIMIT) direction = 'left';
    setSwipe({ x, y, rot, dragging: true, direction });
  };

  const handlePointerUp = () => {
    if (!currentKos) return;
    if (swipe.direction) {
      if (swipe.direction === 'right') toggleSaved(currentKos.id);
      setActiveIndex((i) => i + 1);
      setSwipe(initialSwipe);
      startRef.current = null;
    } else if (Math.abs(swipe.x) > SWIPE_LIMIT) {
      setActiveIndex((i) => i + 1);
      setSwipe(initialSwipe);
      startRef.current = null;
    } else {
      setSwipe(initialSwipe);
    }
  };

  if (!currentKos) {
    return (
      <div className="empty-state" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <p style={{ fontFamily: 'var(--font-playfair)', fontSize: 24, fontWeight: 700, color: '#F5F0E8' }}>
          Semua kos sudah dilihat
        </p>
        <p style={{ fontSize: 14, color: '#8A8278' }}>Tidak ada listing baru saat ini.</p>
        <button
          onClick={() => setActiveIndex(0)}
          style={{
            marginTop: 16, padding: '10px 28px', borderRadius: 100,
            border: '1px solid #B8860B', background: 'rgba(184,134,11,0.08)',
            color: '#B8860B', fontWeight: 600, cursor: 'pointer', fontSize: 14,
          }}
        >
          <RotateCcw size={14} style={{ marginRight: 6, display: 'inline' }} />
          Lihat ulang
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <div className="brand">
          <h1>CARI_KOS</h1>
          <p>Premium listings · Jakarta</p>
        </div>
        <Link href="/saved" className="btn-saved" aria-label={`Tersimpan, ${saved.length} kos`}>
          <Heart size={14} aria-hidden="true" />
          Saved ({saved.length})
        </Link>
      </div>

      {/* Counter */}
      <div className="counter-row">
        <div className="badge-live" aria-live="polite">{remaining} kos tersisa</div>
        <Link href="/filter" style={{ fontSize: 13, color: '#B8860B', fontWeight: 600, textDecoration: 'none' }}>
          Atur filter
        </Link>
      </div>

      {/* Swipe area */}
      <div className="stack-area" role="group" aria-label="Kartu kos, geser atau pakai tombol di bawah" style={{ flex: 1 }}>
        <div className="stack">
          {visibleKos.map((k, i) => {
            const style = makeTransform(i, swipe);
            return (
              <div
                key={k.id}
                className="kos-card"
                data-swipe={i === 0 ? swipe.direction : undefined}
                style={{
                  ...style,
                  zIndex: 3 - i,
                  pointerEvents: i === 0 ? 'auto' : 'none',
                }}
                onPointerDown={i === 0 ? handlePointerDown : undefined}
                onPointerMove={i === 0 ? handlePointerMove : undefined}
                onPointerUp={i === 0 ? handlePointerUp : undefined}
              >
                <KosPhoto kos={k} />
                <div className="kos-body">
                  <div className="price-row">
                    <div className="price">
                      {formatCurrency(k.price)}
                      <small> / bulan</small>
                    </div>
                    <span style={{ fontSize: 13, color: '#8A8278' }}>
                      {formatDistance(k.distance_km)} dari pusat
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#8A8278', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} style={{ color: '#B8860B' }} />
                    {k.address || 'Jakarta'}
                  </div>
                  <div className="chip-row">
                    {k.facilities?.slice(0, 4).map((a) => (
                      <span key={a} className="chip">{a}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action bar */}
      <div className="action-bar">
        <button type="button" className="action-btn skip" aria-label={`Lewati ${currentKos.name}`} onClick={() => { setActiveIndex((i) => i + 1); setSwipe(initialSwipe); }}>
          <X size={20} aria-hidden="true" /> Skip
        </button>
        <button type="button" className="action-btn info" aria-label={`Lihat detail ${currentKos.name}`} onClick={() => router.push(`/detail/${currentKos.id}`)}>
          <Info size={20} aria-hidden="true" /> Detail
        </button>
        <button type="button" className="action-btn save" aria-label={`Simpan ${currentKos.name}`} onClick={() => { toggleSaved(currentKos.id); setActiveIndex((i) => i + 1); setSwipe(initialSwipe); }}>
          <Heart size={20} aria-hidden="true" /> Save
        </button>
      </div>
    </>
  );
}
