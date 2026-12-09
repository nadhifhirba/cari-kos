'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrow, IconBack, IconChat, IconHeart, IconPhone, IconStar } from '@/components/icons';
import RoomDrawing from '@/components/room-drawing';
import { formatCurrency, formatDistance, pricePerYear, waLink } from '@/lib/format';
import { kosTypeLabel, useKosStore } from '@/lib/store';

export default function DetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const kos = useKosStore((state) => state.kos);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const index = kos.findIndex((entry) => entry.id === params?.id);
  const item = index >= 0 ? kos[index] : undefined;

  if (!item) {
    return (
      <>
        <section className="page-head">
          <Link href="/" className="back-link">
            <IconBack /> Denah
          </Link>
          <h1 className="display-sm">Kamar tidak ada di denah</h1>
          <p className="lede">
            Kamar ini tidak ada. Buka lagi Lorong B untuk pintu lain.
          </p>
          <Link href="/" className="btn btn-ink">
            Buka denah <IconArrow />
          </Link>
        </section>
      </>
    );
  }

  const number = String(index + 1).padStart(2, '0');
  const saved = item.saved;
  const wa = waLink(item.contact, item.name);

  return (
    <>
      <div className="detail-bar">
        <button type="button" className="back-link" onClick={() => router.back()}>
          <IconBack /> Kembali
        </button>
        <button
          type="button"
          className="btn btn-line btn-small"
          aria-pressed={saved}
          onClick={() => toggleSaved(item.id)}
        >
          <IconHeart filled={saved} />
          {saved ? 'Tersimpan' : 'Simpan'}
        </button>
      </div>

      <section className="detail-head">
        <p className="detail-key">
          Kamar {number} · {kosTypeLabel[item.type]}
        </p>
        <h1 className="display-sm">{item.name}</h1>
        <p className="detail-sub">
          {item.address} · {formatDistance(item.distance_km)} dari stasiun terdekat ·{' '}
          <IconStar /> {item.rating.toFixed(1).replace('.', ',')}
        </p>
      </section>

      <div className="paper">
      <div className="detail-layout">
        <figure className="figure">
          <RoomDrawing kode={item.id} label={`Denah ${item.name}`} />
          <figcaption>
            Gbr. 01 · denah kamar {number}. Ukuran perkiraan, cek langsung saat survei.
          </figcaption>
        </figure>

        <section className="spec" aria-label="Rincian kamar">
          <h2 className="section-head">Rincian</h2>
          <dl className="spec-list">
            <div className="spec-row">
              <dt>Sewa bulanan</dt>
              <dd>{formatCurrency(item.price)}</dd>
            </div>
            <div className="spec-row">
              <dt>Sewa tahunan</dt>
              <dd>{formatCurrency(pricePerYear(item.price))}</dd>
            </div>
            <div className="spec-row">
              <dt>Jarak</dt>
              <dd>{formatDistance(item.distance_km)}</dd>
            </div>
            <div className="spec-row">
              <dt>Tipe</dt>
              <dd>{kosTypeLabel[item.type]}</dd>
            </div>
            <div className="spec-row">
              <dt>Kontak pemilik</dt>
              <dd>{item.contact}</dd>
            </div>
            <div className="spec-row">
              <dt>Status</dt>
              <dd>{saved ? 'Tersimpan di daftarmu' : 'Belum disimpan'}</dd>
            </div>
          </dl>

          <div className="detail-actions">
            <a className="btn btn-ink" href={wa} target="_blank" rel="noreferrer">
              <IconChat /> Hubungi pemilik
            </a>
            <a className="btn btn-line" href={`tel:+62${item.contact.replace(/^0/, '')}`}>
              <IconPhone /> Telepon
            </a>
          </div>
        </section>
      </div>

      <section className="block">
        <h2 className="section-head">Fasilitas</h2>
        <ul className="tags tags-wide">
          {item.facilities.map((facility) => (
            <li key={facility} className="tag">
              {facility}
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2 className="section-head">Catatan pemilik</h2>
        <p className="body-copy">{item.description}</p>
      </section>

      <section className="block">
        <h2 className="section-head">Tata letak lain</h2>
        <div className="figure-row">
          {item.photos.map((photo, photoIndex) => (
            <figure className="figure figure-small" key={photoIndex} data-photo={photo ? 'ada' : 'kosong'}>
              <RoomDrawing
                kode={item.id}
                variant={photoIndex + 1}
                label={`Gambar tambahan ${photoIndex + 1} untuk ${item.name}`}
              />
              <figcaption>
                Gbr. 0{photoIndex + 2} · tata letak alternatif
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="block">
        <h2 className="section-head">Posisi di lorong</h2>
        <div className="site-sketch">
          <svg viewBox="0 0 640 180" role="img" aria-label={`Sketsa posisi kamar ${number} di lorong`}>
            <g className="dwg-line">
              <rect x="40" y="40" width="560" height="100" />
              <line x1="40" y1="90" x2="600" y2="90" className="dwg-thin" />
              {Array.from({ length: 9 }).map((_, i) => (
                <line
                  key={i}
                  x1={40 + (i + 1) * 56}
                  y1="40"
                  x2={40 + (i + 1) * 56}
                  y2="140"
                  className="dwg-thin"
                />
              ))}
            </g>
            <circle className="dwg-mark" cx={40 + (index + 0.5) * 56} cy="65" r="9" />
            <text className="dwg-text" x={40 + (index + 0.5) * 56} y="166" textAnchor="middle">
              Kamar {number}
            </text>
          </svg>
          <p>
            {formatDistance(item.distance_km)} dari stasiun terdekat · urutan pintu di Lorong B
          </p>
        </div>
      </section>

      <div className="detail-foot">
        <Link className="btn btn-line" href="/">
          <IconBack /> Kembali ke denah
        </Link>
        <Link className="btn btn-quiet" href="/saved">
          Kamar tersimpan <IconArrow />
        </Link>
      </div>
      </div>
    </>
  );
}
