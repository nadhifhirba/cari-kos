'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { IconArrow, IconBack, IconChat, IconCheck, IconHeart, IconPhone, IconStar } from '@/components/icons';
import RoomDrawing, { roomSize } from '@/components/room-drawing';
import {
  fitOf,
  fitWord,
  formatCurrency,
  formatDistance,
  formatMetre,
  formatRating,
  pricePerYear,
  rentShare,
  roomNumber,
  roomPhoto,
  waLink
} from '@/lib/format';
import { kosTypeLabel, useKosStore } from '@/lib/store';

export default function DetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const kos = useKosStore((state) => state.kos);
  const savedIds = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const pay = useKosStore((state) => state.pay);
  const index = kos.findIndex((entry) => entry.id === params?.id);
  const item = index >= 0 ? kos[index] : undefined;

  if (!item) {
    return (
      <div className="sheet">
        <h1 className="display-md">Kos tidak ada</h1>
        <p className="lede">Kos ini tidak ada di Lorong. Buka denah untuk kos lain.</p>
        <Link href="/" className="btn btn-fill">
          Buka denah <IconArrow />
        </Link>
      </div>
    );
  }

  const number = roomNumber(index);
  const saved = savedIds.includes(item.id);
  const size = roomSize(item.id);
  const share = pay ? rentShare(item.price, pay) : null;

  return (
    <div className="sheet">
      <div className="bar">
        <button
          type="button"
          className="btn btn-text"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
        >
          <IconBack /> Kembali
        </button>
        <button type="button" className="btn btn-line btn-save" aria-pressed={saved} onClick={() => toggleSaved(item.id)}>
          {saved ? <IconCheck /> : <IconHeart />}
          {saved ? 'Tersimpan' : 'Simpan'}
        </button>
      </div>

      <section className="detail-head">
        <p className="h-mid">
          Kos <span className="num">{number}</span> · {kosTypeLabel[item.type]}
        </p>
        <h1 className="display-detail">{item.name}</h1>
        <p className="lede">
          {item.address}. <span className="num">{formatDistance(item.distance_km)}</span> dari stasiun terdekat ·{' '}
          <IconStar /> <span className="num">{formatRating(item.rating)}</span>
        </p>
      </section>

      <div className="detail-grid">
        <div className="stack">
        <figure className="figure">
          <img className="photo" src={roomPhoto(index)} alt="Foto contoh suasana kamar kos" width={1200} height={900} />
          <figcaption>Foto contoh suasana kamar kos, bukan foto kamar ini.</figcaption>
        </figure>
        <figure className="figure">
          <RoomDrawing kode={item.id} facilities={item.facilities} label={`Denah ${item.name}`} />
          <figcaption>Denah kamar di kos {number}. Ukuran perkiraan, cek langsung saat survei.</figcaption>
        </figure>
        </div>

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
              <dt>Ukuran kamar</dt>
              <dd className="fig">
                {formatMetre(size.w)} × {formatMetre(size.d)} m
              </dd>
            </div>
            {share !== null ? (
              <div className="spec-row">
                <dt>Bagian gajimu</dt>
                <dd>
                  <span className="fig">{share}%</span>, {fitWord[fitOf(share)]}
                </dd>
              </div>
            ) : null}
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
          </dl>
          <div className="contact-row">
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
        <h2 className="h-sec">Fasilitas</h2>
        <ul className="tags">
          {item.facilities.map((facility) => (
            <li key={facility} className="tag">
              {facility}
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2 className="h-sec">Catatan pemilik</h2>
        <p className="body-copy">{item.description}</p>
      </section>

      <section className="block">
        <h2 className="h-sec">Tata letak lain</h2>
        <div className="figure-row">
          {item.photos.map((photo, photoIndex) => (
            <figure className="figure" key={photo}>
              <RoomDrawing
                kode={item.id}
                variant={photoIndex + 1}
                facilities={item.facilities}
                label={`Tata letak alternatif ${photoIndex + 1} untuk ${item.name}`}
              />
              <figcaption>Tata letak alternatif {photoIndex + 1}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="contact-bar">
        <a className="btn btn-fill" href={waLink(item.contact, item.name)} target="_blank" rel="noreferrer">
          <IconChat /> Hubungi pemilik
        </a>
        <a className="btn btn-line" href={`tel:+62${item.contact.replace(/^0/, '')}`}>
          <IconPhone /> Telepon
        </a>
      </div>
    </div>
  );
}
