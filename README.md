# Lorong

Cari kos lewat denah satu lorong: sepuluh pintu, sewa bulanan tertera di tiap pintu, ketuk untuk membukanya.

![Denah Lorong B](public/readme/hero.png)

## Apa ini

Pencari kos untuk mahasiswa dan pekerja muda di Jakarta. Denah lorong memakai sekitar 70% layar: dua baris
kamar mengapit koridor, tiap pintu menampilkan nomor dan sewa. Mengetuk pintu membuka panel kamar di
sampingnya (harga, jarak, fasilitas, catatan pemilik) dengan tombol Detail kamar dan Simpan. Di bawah denah
ada daftar semua kamar yang bisa diurutkan dari yang termurah atau terdekat.

- `/filter` menyaring harga, tipe, jarak, dan fasilitas dengan hasil berupa daftar kamar.
- `/detail/[id]` denah kamar berskala, rincian sewa bulanan dan tahunan, fasilitas, kontak WhatsApp dan telepon.
- `/saved` daftar kamar yang ditandai untuk dibandingkan.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Catatan

Data kos adalah data contoh di `src/lib/store.ts`, disimpan di memori dan kembali ke awal saat halaman
dimuat ulang. Nomor kontak juga contoh. Tipografi: Red Hat Display untuk judul, Red Hat Text untuk teks,
Red Hat Mono untuk nomor kamar dan ukuran.
