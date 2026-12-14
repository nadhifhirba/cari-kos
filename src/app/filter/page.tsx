'use client';

import Link from 'next/link';
import { useMemo, useRef } from 'react';
import { IconArrow, IconClear } from '@/components/icons';
import {
  activeFilterCount,
  facilitiesCatalog,
  kosTypeLabel,
  type TypeOption,
  useFilterStore,
  useKosStore
} from '@/lib/store';
import { formatCurrency, formatDistance, formatRating, groupDigits, readDigits, roomNumber } from '@/lib/format';
import { Mark } from '@/components/logo';

const typeOptions: TypeOption[] = ['all', 'putra', 'putri', 'campur'];
const PRICE_CEILING = 20000000;

function priceError(text: string): string | null {
  if (text.trim() === '') return 'Isi harga maksimal dulu.';
  const value = readDigits(text);
  if (value === 0) return 'Harga harus lebih dari Rp 0.';
  if (value > PRICE_CEILING) return `Terlalu besar. Maksimal ${formatCurrency(PRICE_CEILING)}.`;
  return null;
}

export default function FilterPage() {
  const kos = useKosStore((state) => state.kos);
  const priceText = useFilterStore((state) => state.priceText);
  const type = useFilterStore((state) => state.type);
  const maxDistance = useFilterStore((state) => state.maxDistance);
  const selectedFacilities = useFilterStore((state) => state.facilities);
  const setFilter = useFilterStore((state) => state.set);
  const reset = useFilterStore((state) => state.reset);
  const freshFocus = useRef(false);
  const priceRef = useRef<HTMLInputElement>(null);

  const error = priceError(priceText);
  const maxPrice = error ? null : readDigits(priceText);

  const filtered = useMemo(() => {
    if (maxPrice === null) return [];
    return kos.filter(
      (item) =>
        item.price <= maxPrice &&
        (type === 'all' || item.type === type) &&
        item.distance_km <= maxDistance &&
        selectedFacilities.every((facility) => item.facilities.includes(facility))
    );
  }, [kos, maxPrice, type, maxDistance, selectedFacilities]);

  const toggleFacility = (facility: string) =>
    setFilter({
      facilities: selectedFacilities.includes(facility)
        ? selectedFacilities.filter((entry) => entry !== facility)
        : [...selectedFacilities, facility]
    });

  const cheapest = Math.min(...kos.map((item) => item.price));
  const belowAll = maxPrice !== null && maxPrice < cheapest;

  const activeCount = activeFilterCount({ priceText, type, maxDistance, facilities: selectedFacilities });

  return (
    <div className="sheet">
      <h1 className="display-md">Filter kos</h1>
      <p className="lede">Atur harga, tipe, jarak, dan fasilitas; daftar menyusut tiap syarat.</p>

      <div className="filter-grid">
        <section className="controls" aria-label="Penyaring kos">
          <div className="control">
            <label className="control-label" htmlFor="harga">
              Harga maksimal per bulan
            </label>
            <div className="money">
              <span className="money-unit" aria-hidden="true">
                Rp
              </span>
              <input
                id="harga"
                ref={priceRef}
                className="field-input fig"
                inputMode="numeric"
                autoComplete="off"
                value={priceText}
                aria-invalid={error !== null || belowAll}
                aria-describedby="harga-pesan"
                onFocus={(event) => {
                  freshFocus.current = true;
                  event.currentTarget.select();
                }}
                onMouseUp={(event) => {
                  if (freshFocus.current) event.preventDefault();
                  freshFocus.current = false;
                }}
                onChange={(event) => {
                  freshFocus.current = false;
                  setFilter({ priceText: groupDigits(event.target.value) });
                }}
              />
              {priceText !== '' ? (
                <button
                  type="button"
                  className="field-clear"
                  aria-label="Hapus harga"
                  onClick={() => {
                    setFilter({ priceText: '' });
                    priceRef.current?.focus();
                  }}
                >
                  <IconClear />
                </button>
              ) : null}
            </div>
            <p id="harga-pesan" className="field-msg" data-state={error || belowAll ? 'error' : 'ok'}>
              {error ??
                (belowAll
                  ? `Belum ada kos semurah ini. Yang termurah ${formatCurrency(cheapest)} per bulan.`
                  : `Menampilkan kos sampai ${formatCurrency(maxPrice ?? 0)}. Termurah ${formatCurrency(cheapest)}.`)}
            </p>
            {belowAll ? (
              <button
                type="button"
                className="btn btn-line btn-fit"
                onClick={() => setFilter({ priceText: groupDigits(String(cheapest)) })}
              >
                Naikkan ke {formatCurrency(cheapest)}
              </button>
            ) : null}
          </div>

          <div className="control">
            <span className="control-label" id="tipe-label">
              Tipe kamar
            </span>
            <div className="seg" role="group" aria-labelledby="tipe-label">
              {typeOptions.map((option) => (
                <button
                  type="button"
                  key={option}
                  className="seg-btn"
                  aria-pressed={type === option}
                  onClick={() => setFilter({ type: option })}
                >
                  {option === 'all' ? 'Semua' : kosTypeLabel[option]}
                </button>
              ))}
            </div>
          </div>

          <div className="control">
            <label className="control-label" htmlFor="jarak">
              Jarak maksimal ke stasiun: <span className="num">{formatDistance(maxDistance)}</span>
            </label>
            <input
              id="jarak"
              className="range"
              type="range"
              min={0.5}
              max={5}
              step={0.1}
              value={maxDistance}
              onChange={(event) => setFilter({ maxDistance: Number(event.target.value) })}
            />
          </div>

          <div className="control">
            <span className="control-label">
              Fasilitas wajib: <span className="num">{selectedFacilities.length}</span> dipilih
            </span>
            <div className="checks">
              {facilitiesCatalog.map((facility) => (
                <button
                  type="button"
                  key={facility}
                  className="check"
                  aria-pressed={selectedFacilities.includes(facility)}
                  onClick={() => toggleFacility(facility)}
                >
                  {facility}
                </button>
              ))}
            </div>
          </div>

          <div className="control-foot">
            <span>
              {activeCount === 0 ? 'Belum ada syarat' : (
                <>
                  <span className="num">{activeCount}</span> syarat aktif
                </>
              )}
            </span>
            <button type="button" className="btn btn-line" onClick={reset} disabled={activeCount === 0}>
              Atur ulang
            </button>
          </div>
          {activeCount === 0 ? <p className="field-msg">Atur ulang aktif setelah ada syarat yang diubah.</p> : null}
        </section>

        <section className="results" id="hasil" aria-live="polite">
          <div className="results-head">
            {error ? (
              <h2 className="h-mid">Hasil</h2>
            ) : (
              <>
                <h2 className="h-mid">
                  <span className="num">{filtered.length}</span> kos cocok
                </h2>
                <span className="muted">
                  dari <span className="num">{kos.length}</span> kos
                </span>
              </>
            )}
          </div>

          {error ? (
            <p className="results-wait">Daftar kos muncul setelah harga maksimal diperbaiki.</p>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <Mark className="empty-mark" />
              <p className="h-mid">Tidak ada kos</p>
              <p className="body-copy">
                Tidak ada kos yang lolos semua syarat ini. Naikkan harga atau kurangi fasilitas wajib.
              </p>
              <button type="button" className="btn btn-line" onClick={reset}>
                Atur ulang syarat
              </button>
            </div>
          ) : (
            <ol className="index">
              {filtered.map((item) => (
                <li key={item.id}>
                  <Link className="index-row" href={`/detail/${item.id}`}>
                    <span className="index-no fig">{roomNumber(kos.indexOf(item))}</span>
                    <span className="index-main">
                      <span className="index-name">{item.name}</span>
                      <span className="index-meta">
                        {kosTypeLabel[item.type]} · <span className="num">{formatDistance(item.distance_km)}</span> ·{' '}
                        <span className="num">{formatRating(item.rating)}</span>
                      </span>
                    </span>
                    <span className="index-rent fig">{formatCurrency(item.price)}</span>
                    <IconArrow className="index-go" />
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="results-bar" aria-live="polite">
        <p>
          {error ? (
            'Harga belum terbaca'
          ) : (
            <>
              <span className="num">{filtered.length}</span> dari <span className="num">{kos.length}</span> kos cocok
            </>
          )}
        </p>
        {error ? (
          <a href="#harga" className="btn btn-fill" onClick={() => priceRef.current?.focus()}>
            Perbaiki harga
          </a>
        ) : filtered.length === 0 ? (
          <button type="button" className="btn btn-fill" onClick={reset}>
            Atur ulang syarat
          </button>
        ) : (
          <a href="#hasil" className="btn btn-fill">
            Lihat {filtered.length} kos <IconArrow />
          </a>
        )}
      </div>
    </div>
  );
}
