# JanjiKita Studio

Website pembuat undangan digital dengan empat langkah: pilih acara, desain, detail, lalu bagikan. Mendukung 10 jenis acara, 32 desain orisinal, pratinjau langsung, akun Firebase, penyimpanan lokal, serta tautan publik atas nama penerima.

Katalog memiliki filter untuk 10 jenis acara; editor merekomendasikan desain sesuai acara (minimal dua pilihan) dengan opsi untuk melihat semua 32 desain. ID 12 template lama tetap kompatibel.

## Antarmuka Glass Studio

Tema ungu dan putih, navbar desktop mengambang dengan indikator halaman aktif, serta navigasi cepat bawah di ponsel. Ikon garis vektor orisinal konsisten di navbar desktop, menu seluler, aksi akun/editor dan kartu akses cepat. Kartu katalog, editor, dashboard, dan dialog menggunakan permukaan transparan dengan blur terkontrol dan transisi; dukungan prefers-reduced-motion. Desain sampul dan halaman tamu setiap template tetap menggunakan palet asli.

## Halaman dan navigasi

Navbar membuka tampilan terpisah (bukan menggulir beranda). Sepuluh kategori memakai ikon vektor orisinal bergaya ungu, digunakan kembali pada pemilih acara di editor. ID elemen halaman terpisah dari slug rute agar browser tidak mencoba menggulir ke anchor dan menutupi judul di bawah navbar. Rute berbasis hash dapat dibuka langsung di GitHub Pages tanpa server tambahan:

- `#beranda` atau URL utama: beranda.
- `#acara`: pilihan jenis acara.
- `#tema`: katalog dan filter template.
- `#fitur`: perlengkapan undangan.
- `#undangan`: dashboard undangan tersimpan.
- `#buat`: editor undangan.

Tombol kembali/maju browser dan refresh mempertahankan halaman yang dipilih. Perubahan editor yang belum disimpan tidak dipulihkan setelah refresh. Tautan tamu lama (`?undangan=` dan `?invite=`) menggunakan tampilan tersendiri.

## Detail adaptif untuk 10 acara

Langkah Detail menampilkan identitas, profil, contoh agenda, lokasi, dan kalimat undangan yang sesuai kategori. Contohnya usia ulang tahun, nama orang tua pada aqiqah/khitanan, institusi dan gelar wisuda, informasi usaha pada peresmian, serta tema/penceramah pengajian. Profil khusus opsional tampil tepat setelah identitas. Perlengkapan umum tetap tersedia untuk semua kategori. Nama kedua tidak diwajibkan; data profil kedua pada undangan lama tetap dapat diedit.

Skema snapshot dan Firestore tidak berubah: kolom profil lama dipakai kembali sebagai dua baris informasi kontekstual pada acara satu nama. Isi undangan lama tidak dimigrasi atau dihapus. Untuk mencegah salah makna, perubahan kategori pada draf yang memiliki identitas meminta konfirmasi sebelum mengosongkan judul, nama dan profil; jadwal, lokasi, pesan khusus serta modul lain tetap dipertahankan.

## Perlengkapan undangan

- Profil penyelenggara atau mempelai: foto, nama orang tua, perkenalan.
- Jadwal utama dan hingga 5 acara tambahan, tautan lokasi masing-masing, WIB/WITA/WIT, hitung mundur ke acara berikutnya, dan kalender .ics.
- Galeri hingga 8 foto, 5 momen cerita, musik dengan kontrol pemutaran, dan hingga 3 rekening/e-wallet opsional dengan tombol salin.
- RSVP dengan status hadir/tidak hadir/ragu, jumlah orang, dan ucapan privat untuk pemilik. Untuk snapshot, form diteruskan ke WhatsApp jika nomor tersedia.
- Daftar privat hingga 300 tamu, status yang bisa diperbarui pemilik, tautan bernama, berbagi WhatsApp dan ekspor CSV.
- QR PNG dibuat lokal; tautan terlalu panjang membutuhkan publikasi online.
- Publikasi online secara eksplisit dengan tautan pendek stabil, perbarui/nonaktifkan tautan, dashboard respons (500 respons terbaru dan ekspor), dan hapus respons.

Foto dan audio menggunakan tautan publik, bukan upload berkas atau layanan pembayaran. Nomor rekening hanya tampil jika pemilik mengaktifkan amplop digital. Undangan berbasis snapshot memuat datanya dalam URL, tidak ikut berubah, dan tidak dapat ditarik kembali. Publikasi online mengizinkan siapa saja yang memiliki tautan membacanya, bukan sistem autentikasi tamu. Nama penerima adalah parameter personalisasi, bukan bukti identitas.

## Menjalankan

Website statis, tidak memerlukan proses build. Sajikan file dari root repositori dengan server HTTP:

```sh
python -m http.server 8000
```

Buka http://localhost:8000/. Untuk produksi gunakan hosting HTTPS. Salin seluruh struktur file, termasuk `assets/`.

## Struktur

- `index.html`: enam tampilan halaman studio, halaman tamu, dialog akun.
- `assets/style.css`: gaya dasar dan tata letak responsif.
- `assets/studio-glass.css`: tema antarmuka ungu-putih dan navbar responsif.
- `assets/templates.css`: 32 template premium, sampul, katalog, dan pratinjau.
- `assets/templates/`: ilustrasi orisinal, WebP.
- `assets/fonts/`: Bodoni Moda dan Jost, lisensi SIL Open Font License.
- `assets/features.js`, `assets/features.css`: modul perlengkapan, publikasi, daftar tamu, RSVP, QR dan tampilannya.
- `assets/qr.js`, `assets/QR-LICENSE.txt`: generator QR lokal (Kode QR JavaScript, Kazuhiko Arase, MIT).
- `assets/app.js`: editor, pratinjau, tautan, akun, simpan/edit/hapus, kalender.
- `firestore.rules`: aturan owner-only untuk data privat, get-by-ID publik, create-only untuk RSVP.
- `FIREBASE_SETUP.md`: konfigurasi, batasan, dan pengujian operasional.
- `tests/app.test.cjs`: pengujian Node.js.

## Pengujian

```sh
node --check assets/app.js
node --check assets/features.js
node --check assets/qr.js
node --test tests/app.test.cjs
```

Mencakup format lama/baru, 32 desain, escaping, URL, tanggal dan nomor, privasi data tamu, timezone, status publikasi, penyimpanan lokal dan cloud tiruan, format RSVP, CSV dan matriks QR. Pengujian browser desktop/HP dan Firebase sungguhan tetap diperlukan sebelum produksi.

### Checklist manual

- Uji setiap navbar desktop dan bawah ponsel: hanya halaman aktif tampil, URL berubah, indikator aktif benar. Buka rute langsung, refresh, tombol kembali/maju browser, lalu kembali dari editor.

- Pilih tema; buka pratinjau dan editor. Isi profil, acara tambahan, galeri, cerita dan rekening. Aktifkan/nonaktifkan amplop digital; periksa tampilan konten.
- Simpan lokal, edit, buka dashboard, tambah nama tamu, ubah status, simpan, muat kembali, unduh CSV.
- Buat tautan bernama dan QR, uji pemindaian QR serta semua jadwal pada kalender. Coba buka link pada browser privat/HP.
- Verifikasi WhatsApp RSVP, kontrol musik, foto publik, dan tautan versi lama.
- Uji publikasi dan keamanan database mengikuti FIREBASE_SETUP.md; lakukan di project pengujian sebelum produksi.


## Upload foto dari perangkat (Media Upload)
- Foto acara, foto profil, dan maksimal 8 foto album bisa dipilih langsung dari galeri. JPG/PNG/WebP, ukuran sumber sampai 20 MB, kompresi JPEG otomatis, pratinjau, progres dan pembatalan.
- Masuk ke akun terlebih dahulu; fitur memerlukan Firebase Storage yang dikonfigurasi sesuai [FIREBASE_SETUP.md](FIREBASE_SETUP.md#5-upload-foto-dari-galeri-opsional-konfigurasi-sebelum-rilis). URL foto lama tetap opsional; musik masih berbasis URL.
- Foto upload dapat dibaca oleh siapa saja yang memiliki URL bertoken. Melepas foto tidak menghapus file dari bucket. Billing dan aturan Storage memerlukan persetujuan serta uji produksi terpisah.
