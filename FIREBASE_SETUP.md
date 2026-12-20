# Konfigurasi Firebase JanjiKita Studio

Website tetap dapat membuat dan menyimpan snapshot undangan tanpa akun. Publikasi online, penyimpanan akun, dan respons RSVP online menggunakan Firebase Authentication + Cloud Firestore. Konfigurasi Web App yang sebelumnya ada dipertahankan di `assets/app.js`.

## 1. Konfigurasi project

1. Buka https://console.firebase.google.com/ dan pilih project website.
2. Pastikan Authentication > Sign-in method > Email/Password aktif dan domain hosting termasuk Authorized domains.
3. Pastikan Cloud Firestore sudah dibuat.
4. Jika memakai project pengujian, ganti `FIREBASE_CONFIG` pada salinan aplikasi dengan konfigurasi Web App project tersebut.

Jangan menempatkan service account key, private key, atau kredensial admin dalam frontend.

## 2. Aturan Firestore — wajib sebelum online

Cadangkan aturan Firestore saat ini. Di project pengujian, gunakan aturan dalam `firestore.rules`, lalu verifikasi matriks pengujian di bawah. Setelah lolos, terapkan pada project produksi melalui Firebase Console > Firestore Database > Rules > Publish. Apabila menggunakan CLI, pastikan project dan konfigurasi deploy menunjuk project yang benar dan file aturan tersebut. Menggabungkan pull request atau deploy GitHub Pages **tidak otomatis mengubah aturan Firestore**.

Arsitektur:

- `users/{uid}/invites/{inviteId}` — hanya pemilik UID. Termasuk draft, daftar tamu, dan metadata ID publikasi.
- `publishedInvites/{publicId}` — hanya isi publik, akses get berdasarkan ID saat aktif (tanpa list), pemilik saja yang menerbitkan/memperbarui/menonaktifkan. Penulisan dokumen publik dan draft dilakukan satu batch; rule memeriksa owner dan relasi private doc.
- `publishedInvites/{publicId}/responses/{responseId}` — pengunjung hanya boleh membuat respons dengan skema terbatas ketika publikasi aktif dan RSVP diaktifkan. Pemilik boleh membaca/menghapus respons, pengunjung tidak boleh list/read/update/delete.

Referensi resmi: https://firebase.google.com/docs/firestore/security/rules-fields dan https://firebase.google.com/docs/firestore/security/rules-conditions.

## 3. Uji akun dan publikasi

Gunakan dua akun uji (A, B) dan satu browser privat tanpa login.

1. Masuk sebagai A; buat undangan dan **Simpan ke akun**. Edit dan simpan tanpa membuat duplikat.
2. Tambahkan nama tamu, aktifkan RSVP, lalu klik **Terbitkan online**. Jika undangan sebelumnya lokal, publikasi membuat salinan akun; salinan lokal tetap ada.
3. Buka tautan bernama di browser privat. Kirim RSVP hadir dan ucapan. Pastikan dashboard A bisa memuat respons, menerapkan status ke daftar tamu, dan mengunduh CSV.
4. Ubah detail; simpan draft. Tautan online belum berubah sampai **Perbarui publikasi**. Setelah diperbarui, tautan yang sama menampilkan isi baru.
5. Nonaktifkan publikasi; tautan online harus gagal dibuka dan tidak dapat menerima respons. Respons lama tetap bisa dikelola A. Terbitkan kembali menggunakan ID yang sama.
6. Uji penghapusan publikasi: link lebih dulu dinonaktifkan, respons dihapus dalam batch, baru dokumen publik dan draft dihapus. Jika proses terputus, ulangi penghapusan.
7. Uji undangan snapshot tanpa akun dan tautan versi lama. Tautan snapshot tidak dapat dinonaktifkan secara retroaktif.

### Matriks akses yang harus diverifikasi

| Operasi | A, pemilik | B, akun lain | Tamu tanpa login |
|---|---|---|---|
| Baca/tulis draft A atau daftar tamu A | Boleh | Ditolak | Ditolak |
| Get publikasi aktif dengan ID | Boleh | Boleh | Boleh |
| List koleksi publikasi | Ditolak | Ditolak | Ditolak |
| Ubah/matikan publikasi A | Boleh | Ditolak | Ditolak |
| Get publikasi tidak aktif | Boleh | Ditolak | Ditolak |
| Buat RSVP valid pada publikasi aktif & RSVP aktif | Boleh | Boleh | Boleh |
| Buat RSVP dengan field asing, jumlah/status tidak valid, atau publikasi nonaktif | Ditolak | Ditolak | Ditolak |
| Baca/list/hapus RSVP A | Boleh | Ditolak | Ditolak |
| Edit RSVP yang sudah tersimpan | Ditolak | Ditolak | Ditolak |

Uji Rules Playground atau emulator dengan kondisi tersebut; unit test aplikasi menggunakan mock dan bukan pengganti verifikasi aturan pada project nyata.

## 4. Privasi dan pengoperasian

- Jangan gunakan informasi sensitif pada isi publik. Nama penerima di URL dapat terlihat oleh siapa saja yang memperoleh tautannya. Daftar tamu lengkap tidak masuk URL/dokumen publik.
- Aktifkan amplop digital hanya dengan izin pemilik rekening. Aplikasi hanya menampilkan informasi dan tidak memproses transaksi.
- Foto dapat dipilih langsung dari perangkat bila Cloud Storage telah dikonfigurasi (lihat bagian 5). URL HTTP(S) lama tetap didukung; musik masih memakai URL publik.
- Form RSVP terbuka bagi pemegang link. Nama dan guest ID tidak mengautentikasi identitas tamu; duplikasi/spam mungkin terjadi. Periksa respons, gunakan penghapusan respons, dan terapkan App Check serta pembatasan laju melalui backend bila diperlukan sebelum penggunaan skala besar.
- Dashboard menampilkan maksimal 500 respons terbaru. Perhatikan kuota Firebase dan biaya penyimpanan/baca/tulis.

## 5. Upload foto dari galeri (opsional, konfigurasi sebelum rilis)

Upload langsung menggunakan Firebase Storage SDK dan akun Firebase Authentication yang sudah ada. Tautan unduhan HTTPS disimpan pada field lama, tanpa menyimpan data gambar di Firestore atau URL snapshot. Tidak ada perubahan Firestore Rules.

1. Periksa Firebase Console > Storage. Cloud Storage saat ini mensyaratkan paket Blaze (pay-as-you-go). Jangan aktifkan billing tanpa izin pemilik; baca https://firebase.google.com/docs/storage/web/start dan https://firebase.google.com/pricing.
2. Cocokkan nama bucket yang benar dengan `MEDIA_STORAGE_BUCKET` di `assets/media.js`. Kode menggunakan calon nama default baru `undangan-f6eea.firebasestorage.app`; ini belum diverifikasi pada console. Bucket lama mungkin berakhiran `.appspot.com`.
3. Cadangkan aturan Storage. Terapkan `storage.rules` di project uji; bila bucket dipakai aplikasi lain, gabungkan aturan secara hati-hati agar akses lain tidak berubah. Jangan menerapkan aturan ini pada produksi tanpa pengujian dan persetujuan.
4. Uji dari Android/iOS: masuk, pilih foto utama, foto profil, dan 8 item album; uji JPG/PNG/WebP, file rusak, >20 MB, pembatalan, koneksi terputus, penggantian foto, keluar akun dan membuka tautan di browser tamu tanpa login. HEIC belum didukung; konversi ke JPG. Foto diubah ke JPEG (transparansi menjadi putih), sisi maksimum 1600 px dan maksimal 700 KiB.
5. Uji Rules dengan dua akun: pemilik boleh membuat foto JPEG dalam path UID sendiri sampai 700 KiB; akun lain dan anonim tidak boleh membuat, mengubah, menghapus atau list. Pemilik dapat get/delete; URL unduhan bertoken tetap dapat dibaca tamu pemegang URL. Rules mengecek metadata/ukuran, bukan isi biner; pertimbangkan backend validasi dan App Check untuk penggunaan skala besar.
6. Foto diunggah ketika dipilih, bukan ketika undangan diterbitkan. Jangan pilih foto sensitif atau foto orang lain tanpa izin. Melepas/mengganti foto atau menghapus undangan tidak otomatis menghapus berkas Storage karena snapshot lama dapat merujuk ke berkas tersebut. Untuk menghapus permanen, operator perlu menghapus objek atau mencabut token setelah memastikan tidak lagi diperlukan. Foto dapat tersisa jika pengguna membatalkan setelah upload selesai atau koneksi terputus. Audit objek tidak terpakai secara berkala.
7. Kompresi dan batas 8 foto album mengurangi transfer, tetapi tidak membatasi konsumsi total akun atau tarif; aktifkan peringatan anggaran dan pantau penggunaan bila Blaze disetujui. Peringatan anggaran bukan batas biaya. Untuk banyak foto, gunakan tautan publikasi online yang lebih pendek.

Pengujian Storage produksi belum dilakukan. Tidak ada aktivasi billing atau deployment rules otomatis melalui PR GitHub Pages.
