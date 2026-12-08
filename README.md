# CARI_KOS

Pencari kos Jakarta berbentuk tumpukan kartu. Satu kos tampil penuh per layar: foto, harga bulanan,
jarak dari pusat kota, fasilitas, dan tombol untuk menyimpan atau membuka detail.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Route

- `/` tumpukan kartu; geser atau pakai tombol Skip / Detail / Save.
- `/filter` saringan harga, tipe, jarak, dan fasilitas dengan hasil langsung.
- `/detail/[id]` rincian kos, harga per tahun, fasilitas, kontak pemilik.
- `/saved` daftar kos yang ditandai.

## Status

Prototipe portofolio. Data kos adalah data contoh di `src/lib/store.ts`; foto memakai URL luar, dan
kos tanpa foto memakai gradien sebagai pengganti. Simpanan hanya hidup di `localStorage` peramban.
Nomor kontak adalah data contoh, bukan pemilik sungguhan.

Aksesibilitas: satu `h1`, landmark `main`, tautan lompat ke konten, `:focus-visible` di semua kontrol,
`aria-pressed` pada tombol saring dan simpan, serta animasi yang berhenti saat `prefers-reduced-motion`.
