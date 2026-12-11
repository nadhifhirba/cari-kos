'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { IconArrow } from '@/components/icons';
import { facilitiesCatalog, kosTypeLabel, useKosStore } from '@/lib/store';
import { formatCurrency, formatDistance, formatRating, roomNumber } from '@/lib/format';

type TypeOption = 'all' | 'putra' | 'putri' | 'campur';
const typeOptions: TypeOption[] = ['all', 'putra', 'putri', 'campur'];
const DEFAULT_PRICE = 3500000;
const PRICE_CEILING = 20000000;

const group = (value: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value);

function priceError(raw: string): string | null {
  const text = raw.trim();
  if (text === '') return 'Isi harga maksimal dulu.';
  if (text.startsWith('-')) return 'Harga tidak boleh negatif.';
  if (!/^\d+$/.test(text.replace(/\./g, ''))) return 'Tulis angka saja, tanpa koma atau huruf.';
  const value = Number(text.replace(/\./g, ''));
  if (value === 0) return 'Harga harus lebih dari Rp 0.';
  if (value > PRICE_CEILING) return `Terlalu besar. Maksimal ${formatCurrency(PRICE_CEILING)}.`;
  return null;
}

export default function FilterPage() {
  const kos = useKosStore((state) => state.kos);
  const [priceText, setPriceText] = useState(group(DEFAULT_PRICE));
  const [type, setType] = useState<TypeOption>('all');
  const [maxDistance, setMaxDistance] = useState(3);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  const error = priceError(priceText);
  const maxPrice = error ? null : Number(priceText.replace(/\./g, ''));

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
    setSelectedFacilities((current) =>
      current.includes(facility) ? current.filter((entry) => entry !== facility) : [...current, facility]
    );

  const reset = () => {
    setPriceText(group(DEFAULT_PRICE));
    setType('all');
    setMaxDistance(3);
    setSelectedFacilities([]);
  };

  const formatOnBlur = () => {
    if (priceError(priceText) === null) setPriceText(group(Number(priceText.replace(/\./g, ''))));
  };

  const priceChanged = maxPrice !== DEFAULT_PRICE;
  const activeCount =
    selectedFacilities.length + (type === 'all' ? 0 : 1) + (priceChanged ? 1 : 0) + (maxDistance < 3 ? 1 : 0);

  return (
    <div className="sheet">
      <h1 className="display-md">Filter kos</h1>
      <p className="lede">Atur harga, tipe, jarak, dan fasilitas; daftar menyusut tiap syarat.</p>

      <p className="count-sticky" aria-live="polite">
        <span>
          {error ? (
            'Harga belum valid'
          ) : (
            <>
              <span className="num">{filtered.length}</span> dari <span className="num">{kos.length}</span> kos cocok
            </>
          )}
        </span>
        <a href="#hasil" className="btn-text-link">
          Lihat hasil
        </a>
      </p>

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
                className="field-input fig"
                inputMode="numeric"
                autoComplete="off"
                value={priceText}
                aria-invalid={error !== null}
                aria-describedby="harga-pesan"
                onChange={(event) => setPriceText(event.target.value.replace(/[^\d.]/g, ''))}
                onBlur={formatOnBlur}
              />
            </div>
            <p id="harga-pesan" className="field-msg" data-state={error ? 'error' : 'ok'}>
              {error ?? `Menampilkan kos sampai ${formatCurrency(maxPrice ?? 0)}.`}
            </p>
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
                  onClick={() => setType(option)}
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
              onChange={(event) => setMaxDistance(Number(event.target.value))}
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
              <h2 className="h-mid">Hasil menunggu harga yang valid</h2>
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
            <div className="empty">
              <p className="h-mid">Harga belum valid</p>
              <p className="body-copy">{error} Daftar muncul lagi setelah harganya benar.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty">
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
    </div>
  );
}
