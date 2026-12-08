# Cari Kos

Satu lorong kos sebagai denah: sepuluh pintu, harga tertera di tiap daun pintu, klik untuk membuka kamarnya.

![Denah Lorong B](public/readme/hero.png)

## Apa ini

Pencari kos untuk mahasiswa di Jakarta. Alih-alih tumpukan kartu berisi foto, seluruh daftar digambar
sebagai denah satu lorong: dua baris kamar mengapit koridor, tiap pintu punya nomor, sewa bulanan, dan
status (kosong, sedang dibuka, sudah dilihat). Memilih pintu membuka panel kamar di sampingnya: nama,
harga, jarak, fasilitas, serta tombol simpan, lewati, dan detail.

Halaman lain memakai bahasa gambar yang sama:

- `/filter` menyaring harga, tipe, jarak, dan fasilitas, dengan hasil bergaya indeks kamar.
- `/detail/[id]` lembar kamar: denah berskala, rincian sewa bulanan dan setahun, fasilitas, catatan
  pemilik, kontak WhatsApp dan telepon, serta sketsa posisi pintu di lorong.
- `/saved` daftar kamar yang ditandai, siap dibandingkan sebelum menghubungi pemilik.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start        # http://localhost:3000
```

## Catatan

Data kos adalah data contoh di `src/lib/store.ts`, disimpan di memori sehingga kembali ke keadaan awal
saat halaman dimuat ulang. Foto kamar diganti gambar denah karena daftar ini tidak memakai foto asli;
nomor kontak juga contoh, bukan pemilik sungguhan. Tipografi: Space Grotesk untuk display dan teks,
IBM Plex Mono untuk ukuran dan angka.

Aksesibilitas: satu `h1` per halaman, landmark `main`, tautan lompat ke konten, cincin fokus di semua
kontrol, `aria-pressed` pada tombol saring, simpan, dan pintu, target sentuh minimal 44 px, serta
animasi yang berhenti saat `prefers-reduced-motion`.
