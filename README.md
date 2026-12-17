# JanjiKita

Website pembuat undangan digital dengan empat langkah: pilih acara, desain, detail, lalu bagikan. Mendukung 10 jenis acara, 12 desain orisinal, pratinjau langsung, akun Firebase, penyimpanan lokal, dan undangan publik dengan nama penerima.

## Menjalankan

Website statis, tidak memerlukan proses build. Sajikan file dari root repositori dengan server HTTP. Contoh:
```sh
python -m http.server 8000
```
Buka http://localhost:8000/. Untuk produksi, gunakan hosting statis melalui HTTPS. Salin seluruh struktur file, termasuk direktori `assets/`.

## Struktur

- `index.html`: markup beranda, editor, dashboard, halaman tamu, dialog akun.
- `assets/style.css`: gaya dasar dan tata letak responsif.
- `assets/templates.css`: 12 template premium, komponen sampul, katalog, dan pratinjau.
- `assets/templates/`: ilustrasi watercolor/botanical/Nusantara orisinal dari ImageGen, dikompresi WebP.
- `assets/fonts/`: Bodoni Moda dan Jost dalam format WOFF, dengan lisensi SIL Open Font License.
- `assets/app.js`: editor, pratinjau, tautan tamu, akun, simpan/edit/hapus, dan kalender.
- `firestore.rules`: aturan Firestore yang membatasi akses per pemilik.
- `FIREBASE_SETUP.md`: konfigurasi dan pengujian akun.
- `tests/app.test.cjs`: pengujian logika aplikasi dengan Node.js.

## Pengujian

```sh
node --check assets/app.js
node --test tests/app.test.cjs
```

Pengujian mencakup validasi URL/nomor WhatsApp/tanggal, tautan lama dan baru, escaping input, 12 tema dan semua mode tampilan sampul, pengeditan lokal tanpa duplikat, dan operasi cloud dengan Firestore tiruan. Pengujian akun Firebase nyata dan inspeksi visual di perangkat desktop/HP perlu dilakukan sebelum penerbitan.

### Checklist manual

- Gunakan filter kategori, buka pratinjau dan demo, pilih seluruh jenis acara/tema, pindah tahap, dan isi detail pada layar HP maupun desktop.
- Pastikan pratinjau berubah saat mengetik; simpan, edit, dan hapus undangan.
- Buat tautan untuk nama tamu, buka pada tab privat, lalu periksa cover, tanggal, lokasi, hitung mundur, kontrol musik, dan konfirmasi WhatsApp.
- Coba tautan invalid dan tautan versi lama.
- Uji akun dan penyimpanan online mengikuti FIREBASE_SETUP.md.

Hitung mundur menuju awal tanggal acara berdasarkan zona waktu perangkat pengunjung. Tombol **Simpan tanggal** menghasilkan acara kalender sepanjang hari (.ics); waktu acara ditulis sebagai deskripsi. Link menyimpan snapshot undangan, bukan URL yang ikut berubah saat data diedit. Foto dan audio menggunakan URL publik.
