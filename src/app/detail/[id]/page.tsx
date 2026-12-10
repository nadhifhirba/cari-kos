'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrow, IconBack, IconChat, IconHeart, IconPhone, IconStar } from '@/components/icons';
import RoomDrawing from '@/components/room-drawing';
import { formatCurrency, formatDistance, formatRating, pricePerYear, roomNumber, waLink } from '@/lib/format';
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
      <div className="sheet">
        <h1 className="display-md">Kamar tidak ada</h1>
        <p className="lede">Kamar ini tidak ada di Lorong B. Buka denah untuk kamar lain.</p>
        <Link href="/" className="btn btn-fill">
          Buka denah <IconArrow />
        </Link>
      </div>
    );
  }

  const number = roomNumber(index);
  const saved = item.saved;

  return (
    <div className="sheet">
      <div className="bar">
        <button type="button" className="btn btn-text" onClick={() => router.back()}>
          <IconBack /> Kembali
        </button>
        <button type="button" className="btn btn-line" aria-pressed={saved} onClick={() => toggleSaved(item.id)}>
          <IconHeart filled={saved} />
          {saved ? 'Tersimpan' : 'Simpan'}
        </button>
      </div>

      <section className="detail-head">
        <p className="h-mid fig">
          Kamar {number} · {kosTypeLabel[item.type]}
        </p>
        <h1 className="display-md">{item.name}</h1>
        <p className="lede">
          {item.address}. <span className="fig">{formatDistance(item.distance_km)}</span> dari stasiun terdekat ·{' '}
          <IconStar /> <span className="fig">{formatRating(item.rating)}</span>
        </p>
      </section>

      <div className="detail-grid">
        <figure className="figure">
          <RoomDrawing kode={item.id} label={`Denah ${item.name}`} />
          <figcaption>Denah kamar {number}. Ukuran perkiraan, cek langsung saat survei.</figcaption>
        </figure>

        <section className="spec" aria-label="Rincian kamar">
          <p className="spec-price">
            <span className="fig">{formatCurrency(item.price)}</span>
            <span className="slip-unit">per bulan</span>
          </p>
          <dl className="spec-list">
            <div className="spec-row">
              <dt>Sewa per tahun</dt>
              <dd className="fig">{formatCurrency(pricePerYear(item.price))}</dd>
            </div>
            <div className="spec-row">
              <dt>Jarak ke stasiun</dt>
              <dd className="fig">{formatDistance(item.distance_km)}</dd>
            </div>
            <div className="spec-row">
              <dt>Tipe</dt>
              <dd>{kosTypeLabel[item.type]}</dd>
            </div>
            <div className="spec-row">
              <dt>Kontak pemilik</dt>
              <dd className="fig">{item.contact}</dd>
            </div>
            <div className="spec-row">
              <dt>Status</dt>
              <dd>{saved ? 'Tersimpan' : 'Belum disimpan'}</dd>
            </div>
          </dl>
          <div className="actions">
            <a className="btn btn-fill" href={waLink(item.contact, item.name)} target="_blank" rel="noreferrer">
              <IconChat /> Hubungi pemilik
            </a>
            <a className="btn btn-line" href={`tel:+62${item.contact.replace(/^0/, '')}`}>
              <IconPhone /> Telepon
            </a>
          </div>
        </section>
      </div>

      <section className="block">
        <h2 className="h-mid">Fasilitas</h2>
        <ul className="tags">
          {item.facilities.map((facility) => (
            <li key={facility} className="tag">
              {facility}
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2 className="h-mid">Catatan pemilik</h2>
        <p className="body-copy">{item.description}</p>
      </section>

      <section className="block">
        <h2 className="h-mid">Tata letak lain</h2>
        <div className="figure-row">
          {item.photos.map((photo, photoIndex) => (
            <figure className="figure" key={photo}>
              <RoomDrawing
                kode={item.id}
                variant={photoIndex + 1}
                label={`Tata letak alternatif ${photoIndex + 1} untuk ${item.name}`}
              />
              <figcaption>Tata letak alternatif {photoIndex + 1}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="actions end">
        <Link className="btn btn-line" href="/">
          <IconBack /> Kembali ke denah
        </Link>
        <Link className="btn btn-text" href="/saved">
          Kamar tersimpan <IconArrow />
        </Link>
      </div>
    </div>
  );
}
