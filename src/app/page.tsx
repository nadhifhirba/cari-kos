'use client';

import Link from 'next/link';
import { Fragment, type Ref, useEffect, useMemo, useRef, useState } from 'react';
import { DoorSwing, IconArrow, IconChat, IconCheck, IconClear, IconHeart, IconStar } from '@/components/icons';
import RoomDrawing, { roomSize } from '@/components/room-drawing';
import {
  type Fit,
  fitOf,
  fitWord,
  formatCurrency,
  formatDistance,
  formatMetre,
  formatRating,
  groupDigits,
  hasMoneyWords,
  parseMoney,
  rentShare,
  shareText,
  roomNumber,
  roomPhoto,
  waLink
} from '@/lib/format';
import { Kos, kosTypeLabel, useKosStore } from '@/lib/store';

const PAY_FLOOR = 500000;
const SAMPLE_PAY = 6000000;

type SortKey = 'harga' | 'jarak';

export default function HomePage() {
  const kosList = useKosStore((state) => state.kos);
  const saved = useKosStore((state) => state.saved);
  const toggleSaved = useKosStore((state) => state.toggleSaved);
  const pay = useKosStore((state) => state.pay);

  const [activeId, setActiveId] = useState<string>(kosList[0].id);
  const [opened, setOpened] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('harga');
  const [phone, setPhone] = useState(false);
  const picked = useRef(false);
  const slipRef = useRef<HTMLElement>(null);
  const inlineRef = useRef<HTMLElement>(null);

  const pick = (id: string) => {
    picked.current = true;
    setOpened(true);
    setActiveId(id);
  };

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!picked.current) return;
    picked.current = false;
    const slip = [inlineRef.current, slipRef.current].find((el) => el && el.offsetParent !== null);
    if (!slip) return;
    const box = slip.getBoundingClientRect();
    const floor = window.innerWidth <= 700 ? window.innerHeight - 64 : window.innerHeight;
    if (box.bottom > floor || box.top < 0) slip.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  const active = kosList.find((item) => item.id === activeId) ?? kosList[0];
  const activeIndex = kosList.indexOf(active);
  const isSaved = saved.includes(active.id);
  const share = pay ? rentShare(active.price, pay) : null;

  const sorted = useMemo(
    () => [...kosList].sort((a, b) => (sortBy === 'harga' ? a.price - b.price : a.distance_km - b.distance_km)),
    [kosList, sortBy]
  );
  const cheapest = Math.min(...kosList.map((item) => item.price));
  const priciest = Math.max(...kosList.map((item) => item.price));

  const renderDoors = (from: number, to: number, row: 'top' | 'bottom') =>
    kosList.slice(from, to).map((item, i) => (
      <Fragment key={item.id}>
        <Door
          item={item}
          index={from + i}
          row={row}
          selected={active.id === item.id}
          shut={phone && !opened}
          saved={saved.includes(item.id)}
          share={pay ? rentShare(item.price, pay) : null}
          onPick={pick}
        />
        {opened && active.id === item.id ? (
          <Slip
            className="slip slip--inline"
            innerRef={inlineRef}
            active={active}
            activeIndex={activeIndex}
            share={share}
            pay={pay}
            isSaved={isSaved}
            onSave={() => toggleSaved(active.id)}
          />
        ) : null}
      </Fragment>
    ));

  return (
    <>
      <div className="field">
        <section className="plan" aria-label="Denah Lorong" data-opened={opened}>
          <div className="hall-copy">
            <h1 className="title">Lorong</h1>
            <div className="hall-text">
              <p className="stat">
                <span className="num">{kosList.length}</span> pintu kos, sewa {formatCurrency(cheapest)} sampai{' '}
                {formatCurrency(priciest)} per bulan. Ketuk pintu untuk membuka kosnya.
              </p>
              <PayGauge />
            </div>
          </div>
          <div className="doors doors-top">{renderDoors(0, 5, 'top')}</div>
          <div className="doors doors-bottom">{renderDoors(5, 10, 'bottom')}</div>
        </section>

        <Slip
          className="slip slip--wide"
          innerRef={slipRef}
          active={active}
          activeIndex={activeIndex}
          share={share}
          pay={pay}
          isSaved={isSaved}
          onSave={() => toggleSaved(active.id)}
        />
      </div>

      <section className="roster" aria-label="Daftar kos">
        <div className="roster-head">
          <h2 className="h-mid">Semua kos</h2>
          <div className="seg" role="group" aria-label="Urutkan daftar">
            {(['harga', 'jarak'] as const).map((option) => (
              <button
                type="button"
                key={option}
                className="seg-btn"
                aria-pressed={sortBy === option}
                onClick={() => setSortBy(option)}
              >
                {option === 'harga' ? 'Termurah' : 'Terdekat ke stasiun'}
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
                    {kosTypeLabel[item.type]} · <span className="num">{formatDistance(item.distance_km)}</span> ke stasiun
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

type SlipProps = {
  className: string;
  innerRef: Ref<HTMLElement>;
  active: Kos;
  activeIndex: number;
  share: number | null;
  pay: number | null;
  isSaved: boolean;
  onSave: () => void;
};

function Slip({ className, innerRef, active, activeIndex, share, pay, isSaved, onSave }: SlipProps) {
  const size = roomSize(active.id);
  return (
    <aside className={className} ref={innerRef} aria-label="Kos yang sedang dibuka" aria-live="polite">
      <div className="slip-media" key={active.id}>
        <figure className="slip-photo">
          <img src={roomPhoto(activeIndex)} alt={`Foto contoh kamar ${active.name}`} width={1200} height={900} />
          <figcaption>Foto contoh</figcaption>
        </figure>
        <PlanButton
          kode={active.id}
          name={active.name}
          facilities={active.facilities}
          size={`${formatMetre(size.w)} × ${formatMetre(size.d)} m`}
        />
      </div>
      <div className="slip-main">
        <p className="slip-key">
          Kos {roomNumber(activeIndex)} · {kosTypeLabel[active.type]} · <IconStar />{' '}
          <span className="num">{formatRating(active.rating)}</span>
        </p>
        <h2 className="slip-name">{active.name}</h2>
        <p className="slip-meta">
          {active.address}. <span className="num">{formatDistance(active.distance_km)}</span> dari stasiun terdekat.
        </p>
        {share !== null && pay ? (
          <p className="slip-fit" data-fit={fitOf(share)}>
            Sewa ini <span className="num">{shareText(share)}%</span> gajimu, {fitWord[fitOf(share)]}. Sisa{' '}
            <span className="num">{formatCurrency(Math.max(pay - active.price, 0))}</span> per bulan untuk hidup.
          </p>
        ) : null}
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
          <a className="btn btn-fill" href={waLink(active.contact, active.name)} target="_blank" rel="noreferrer">
            <IconChat /> Hubungi lewat WhatsApp
          </a>
          <Link className="btn btn-line" href={`/detail/${active.id}`}>
            Detail <IconArrow />
          </Link>
          <button
            type="button"
            className="btn btn-line btn-save"
            aria-pressed={isSaved}
            onClick={onSave}
          >
            {isSaved ? <IconCheck /> : <IconHeart />}
            {isSaved ? 'Tersimpan' : 'Simpan'}
          </button>
        </div>
      </div>
    </aside>
  );
}

type PlanButtonProps = { kode: string; name: string; facilities: string[]; size: string };

function PlanButton({ kode, name, facilities, size }: PlanButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  return (
    <figure className="slip-plan">
      <button
        type="button"
        ref={openerRef}
        className="slip-plan-open"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <RoomDrawing kode={kode} facilities={facilities} label={`Denah kamar ${name}`} />
        <figcaption>
          Denah <span className="num">{size}</span>
          <span className="slip-plan-more">Perbesar denah</span>
        </figcaption>
      </button>
      <dialog
        ref={dialogRef}
        className="plan-dialog"
        aria-labelledby={`plan-title-${kode}`}
        onClose={() => openerRef.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="plan-dialog-head">
          <h2 className="plan-dialog-title" id={`plan-title-${kode}`}>
            Denah {name}, <span className="num">{size}</span>
          </h2>
          <button type="button" className="btn btn-line" onClick={() => dialogRef.current?.close()}>
            Tutup
          </button>
        </div>
        <div className="plan-dialog-body">
          <RoomDrawing kode={kode} facilities={facilities} label={`Denah kamar ${name}, ukuran ${size}`} />
        </div>
      </dialog>
    </figure>
  );
}

type DoorProps = {
  item: Kos;
  index: number;
  row: 'top' | 'bottom';
  selected: boolean;
  shut: boolean;
  saved: boolean;
  share: number | null;
  onPick: (id: string) => void;
};

function Door({ item, index, row, selected, shut, saved, share, onPick }: DoorProps) {
  const fit: Fit | undefined = share === null ? undefined : fitOf(share);
  return (
    <button
      type="button"
      className="door"
      data-row={row}
      data-selected={selected}
      data-saved={saved}
      data-fit={fit}
      aria-pressed={selected && !shut}
      aria-label={`Kos ${roomNumber(index)}, ${item.name}, ${kosTypeLabel[item.type]}, ${formatDistance(item.distance_km)}, ${formatCurrency(item.price)} per bulan${share !== null && fit ? `, ${shareText(share)}% gaji, ${fitWord[fit]}` : ''}${saved ? ', tersimpan' : ''}`}
      onClick={() => onPick(item.id)}
    >
      <span className="door-no fig">
        Kos {roomNumber(index)}
        {saved ? <IconHeart filled className="door-heart" /> : null}
      </span>
      <span className="door-name">{item.name}</span>
      <span className="door-meta">
        {kosTypeLabel[item.type]} · <span className="num">{formatDistance(item.distance_km)}</span>
      </span>
      <span className="door-rent fig">
        {formatCurrency(item.price)}
        {share !== null ? (
          <>
            {' '}
            <span className="door-share">·&nbsp;{shareText(share)}%</span>
          </>
        ) : null}
      </span>
      <DoorSwing open={selected && !shut} />
    </button>
  );
}

function PayGauge() {
  const pay = useKosStore((state) => state.pay);
  const setPay = useKosStore((state) => state.setPay);
  const kosList = useKosStore((state) => state.kos);
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const freshFocus = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText((current) => (parseMoney(current) === pay ? current : pay ? groupDigits(String(pay)) : ''));
  }, [pay]);

  const value = parseMoney(text);
  const error =
    text === ''
      ? null
      : value === null
        ? 'Tulis angka saja, atau pakai rb dan jt, contoh 6jt atau 6.500.000.'
        : value < PAY_FLOOR
          ? `Gaji bersih per bulan minimal ${formatCurrency(PAY_FLOOR)}. Terbaca ${formatCurrency(value)}.`
          : null;

  const commit = (next: string) => {
    setText(next);
    const amount = parseMoney(next);
    if (next.trim() === '') setPay(null);
    else if (amount !== null && amount >= PAY_FLOOR) setPay(amount);
  };

  const basis = pay ?? SAMPLE_PAY;
  const light = kosList.filter((item) => fitOf(rentShare(item.price, basis)) === 'ok').length;
  const heavy = kosList.filter((item) => fitOf(rentShare(item.price, basis)) === 'heavy').length;
  const middle = kosList.length - light - heavy;
  const echo = pay && value !== null && value >= PAY_FLOOR && hasMoneyWords(text) ? text.trim() : null;

  return (
    <div className="gauge">
      <label className="gauge-label" htmlFor="gaji">
        Gaji bersih per bulan
        <span className="gauge-hint">Dipakai untuk menghitung bagian gaji yang habis untuk sewa</span>
      </label>
      <div className="gauge-field">
        <span className="gauge-unit" aria-hidden="true">
          Rp
        </span>
        <input
          id="gaji"
          ref={inputRef}
          className="gauge-input fig"
          inputMode="text"
          autoComplete="off"
          placeholder="contoh 6.000.000 atau 6jt"
          value={text}
          aria-invalid={touched && error !== null}
          aria-describedby="gaji-pesan"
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
            const raw = event.target.value.slice(0, 20);
            commit(hasMoneyWords(raw) ? raw : groupDigits(raw));
          }}
          onBlur={() => {
            setTouched(true);
            if (value !== null && value >= PAY_FLOOR) setText(groupDigits(String(value)));
          }}
        />
        {text !== '' ? (
          <button
            type="button"
            className="field-clear"
            aria-label="Hapus gaji"
            onClick={() => {
              commit('');
              setTouched(false);
              inputRef.current?.focus();
            }}
          >
            <IconClear />
          </button>
        ) : null}
      </div>
      <p id="gaji-pesan" className="gauge-msg" data-state={touched && error ? 'error' : pay ? 'ok' : 'hint'} aria-live="polite">
        {touched && error ? (
          <span className="gauge-error">{error}</span>
        ) : pay ? (
          <>
            {echo ? (
              <span className="gauge-echo">
                {echo} = <span className="num">{formatCurrency(value as number)}</span>.{' '}
              </span>
            ) : null}
            <span className="num">{light}</span> dari <span className="num">{kosList.length}</span> pintu makan 30% gaji
            atau kurang. <span className="num">{middle}</span> pintu 30 sampai 40%.{' '}
            <span className="num">{heavy}</span> pintu bergaris, lebih dari 40%.
          </>
        ) : (
          <>
            Contoh gaji {formatCurrency(SAMPLE_PAY)}: <span className="num">{light}</span> dari{' '}
            <span className="num">{kosList.length}</span> pintu makan 30% gaji atau kurang.{' '}
            <span className="num">{middle}</span> pintu 30 sampai 40%.{' '}
            <span className="num">{heavy}</span> pintu bergaris, lebih dari 40%.
          </>
        )}
      </p>
      <ul className="gauge-key" aria-label="Arti tanda di pintu">
        <li>
          <span className="gauge-swatch" aria-hidden="true" />
          30% gaji atau kurang, masih aman
        </li>
        <li>
          <span className="gauge-sample" aria-hidden="true">
            37%
          </span>
          30 sampai 40% gaji, mulai berat: pintu polos, lihat persennya
        </li>
        <li>
          <span className="gauge-swatch gauge-swatch--heavy" aria-hidden="true" />
          Bergaris: lebih dari 40% gaji, berat
        </li>
      </ul>
    </div>
  );
}
