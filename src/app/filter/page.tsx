'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { IconArrow, IconBack } from '@/components/icons';
import { facilitiesCatalog, kosTypeLabel, useKosStore } from '@/lib/store';
import { formatCurrency, formatDistance } from '@/lib/format';

const typeOptions: Array<'all' | 'putra' | 'putri' | 'campur'> = ['all', 'putra', 'putri', 'campur'];
const MIN_PRICE = 800000;
const MAX_PRICE = 3500000;

export default function FilterPage() {
  const kos = useKosStore((state) => state.kos);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [type, setType] = useState<'all' | 'putra' | 'putri' | 'campur'>('all');
  const [maxDistance, setMaxDistance] = useState(3);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return kos.filter((item) => {
      const matchPrice = item.price <= maxPrice;
      const matchType = type === 'all' ? true : item.type === type;
      const matchDistance = item.distance_km <= maxDistance;
      const matchFacilities =
        selectedFacilities.length === 0
          ? true
          : selectedFacilities.every((facility) => item.facilities.includes(facility));
      return matchPrice && matchType && matchDistance && matchFacilities;
    });
  }, [kos, maxPrice, type, maxDistance, selectedFacilities]);

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((current) =>
      current.includes(facility)
        ? current.filter((item) => item !== facility)
        : [...current, facility]
    );
  };

  const reset = () => {
    setMaxPrice(MAX_PRICE);
    setType('all');
    setMaxDistance(3);
    setSelectedFacilities([]);
  };

  const activeCount =
    selectedFacilities.length + (type === 'all' ? 0 : 1) + (maxPrice < MAX_PRICE ? 1 : 0) + (maxDistance < 3 ? 1 : 0);

  return (
    <>
      <section className="page-head">
        <Link href="/" className="back-link mono">
          <IconBack /> Denah
        </Link>
        <h1 className="display-sm">Saring denah</h1>
        <p className="lede">
          Batasi harga, tipe, jarak, dan fasilitas; daftar kamar ikut menyusut tiap syarat.
        </p>
      </section>

      <div className="filter-layout">
        <section className="controls" aria-label="Penyaring kamar">
          <div className="control">
            <div className="control-head">
              <span className="control-label">Harga maksimal</span>
              <span className="control-value mono">{formatCurrency(maxPrice)}</span>
            </div>
            <input
              className="range"
              type="range"
              aria-label="Harga maksimal per bulan"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={50000}
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
            />
            <div className="scale mono" aria-hidden="true">
              <span>{formatCurrency(MIN_PRICE)}</span>
              <span>{formatCurrency(MAX_PRICE)}</span>
            </div>
          </div>

          <div className="control">
            <div className="control-head">
              <span className="control-label">Tipe kamar</span>
            </div>
            <div className="seg">
              {typeOptions.map((option) => (
                <button
                  type="button"
                  key={option}
                  className="seg-btn"
                  data-active={type === option}
                  aria-pressed={type === option}
                  onClick={() => setType(option)}
                >
                  {option === 'all' ? 'Semua' : kosTypeLabel[option]}
                </button>
              ))}
            </div>
          </div>

          <div className="control">
            <div className="control-head">
              <span className="control-label">Jarak maksimal</span>
              <span className="control-value mono">{maxDistance.toFixed(1).replace('.', ',')} km</span>
            </div>
            <input
              className="range"
              type="range"
              aria-label="Jarak maksimal dari titik acuan"
              min={0.5}
              max={5}
              step={0.1}
              value={maxDistance}
              onChange={(event) => setMaxDistance(Number(event.target.value))}
            />
            <div className="scale mono" aria-hidden="true">
              <span>0,5 km</span>
              <span>5,0 km</span>
            </div>
          </div>

          <div className="control">
            <div className="control-head">
              <span className="control-label">Fasilitas wajib</span>
              <span className="control-value mono">{selectedFacilities.length} dipilih</span>
            </div>
            <div className="checks">
              {facilitiesCatalog.map((facility) => (
                <button
                  type="button"
                  key={facility}
                  className="check"
                  data-active={selectedFacilities.includes(facility)}
                  aria-pressed={selectedFacilities.includes(facility)}
                  onClick={() => toggleFacility(facility)}
                >
                  <span className="box" aria-hidden="true" />
                  {facility}
                </button>
              ))}
            </div>
          </div>

          <div className="control-foot">
            <span className="mono">
              {activeCount === 0 ? 'Belum ada syarat' : `${activeCount} syarat aktif`}
            </span>
            <button type="button" className="text-btn" onClick={reset} disabled={activeCount === 0}>
              Atur ulang
            </button>
          </div>
        </section>

        <section className="results" aria-live="polite">
          <div className="results-head">
            <h2 className="section-head">
              <span className="count-figure">{String(filtered.length).padStart(2, '0')}</span> kamar
              cocok
            </h2>
            <span className="mono">dari {kos.length} pintu</span>
          </div>

          {filtered.length === 0 ? (
            <div className="empty">
              <p className="mono">Tidak ada kamar</p>
              <p className="body-copy">
                Tidak ada kamar yang lolos semua syarat ini. Longgarkan harga atau kurangi fasilitas
                wajib, lalu lihat lagi.
              </p>
              <button type="button" className="btn btn-line" onClick={reset}>
                Atur ulang syarat
              </button>
            </div>
          ) : (
            <ol className="index">
              {filtered.map((item) => {
                const number = String(kos.indexOf(item) + 1).padStart(2, '0');
                return (
                  <li key={item.id}>
                    <Link className="index-row" href={`/detail/${item.id}`}>
                      <span className="index-no mono">{number}</span>
                      <span className="index-main">
                        <span className="index-name">{item.name}</span>
                        <span className="index-meta mono">
                          {kosTypeLabel[item.type]} · {formatDistance(item.distance_km)} ·{' '}
                          {item.rating.toFixed(1).replace('.', ',')}
                        </span>
                      </span>
                      <span className="index-rent mono">{formatCurrency(item.price)}</span>
                      <span className="index-go" aria-hidden="true">
                        <IconArrow />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
