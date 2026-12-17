# Konfigurasi Firebase JanjiKita

JanjiKita dapat digunakan tanpa akun dan menyimpan undangan di browser. Akun dan penyimpanan online menggunakan Firebase Authentication + Cloud Firestore. Konfigurasi Web App yang sebelumnya ada dipertahankan di `assets/app.js`.

## 1. Periksa project Firebase

1. Buka https://console.firebase.google.com/ dan pilih project website.
2. Pastikan Authentication > Sign-in method > Email/Password aktif.
3. Pada Authentication > Settings > Authorized domains, masukkan domain tempat website ditayangkan jika belum diizinkan.
4. Pastikan Firestore Database sudah dibuat.
5. Jika memindahkan website ke project Firebase lain, ganti `FIREBASE_CONFIG` pada `assets/app.js` sesuai konfigurasi Web App project tersebut.

Jangan menempatkan service account key, private key, atau kredensial admin dalam kode frontend.

## 2. Aturan Firestore

Di Firebase Console > Firestore Database > Rules, cocokkan aturan dengan `firestore.rules` dalam repositori ini. Aturan membatasi akses pada `users/{uid}/invites/{inviteId}` hanya kepada pengguna yang login sebagai pemilik UID. Klik Publish jika aturan belum diterapkan.

## 3. Menguji akun

1. Buka website melalui domain yang diizinkan.
2. Masuk atau buat akun dengan email dan kata sandi.
3. Buat undangan, lanjutkan menuju tahap Bagikan, lalu klik **Simpan ke akun**.
4. Buka **Undangan saya**. Pastikan undangan muncul dengan penanda Akun online.
5. Edit dan simpan kembali; jumlah undangan tidak seharusnya bertambah.
6. Keluar dari akun. Undangan lokal tetap tersedia, sedangkan undangan online hanya tersedia setelah masuk kembali.

Undangan yang dibuat dan disimpan secara lokal tetap berada di browser itu, termasuk saat login. Pengeditan data lama menggunakan format yang sama dan tidak otomatis memindahkannya ke akun. Login/Firestore memerlukan koneksi dan konfigurasi yang benar.

## 4. Tautan undangan pribadi

Tautan tamu membawa salinan isi undangan di parameter URL `undangan` (bukan tautan ke dokumen Firestore). Parameter opsional `to` berisi nama penerima. Undangan dapat dibuka tanpa login, termasuk melalui tautan dari versi lama. Setelah undangan diedit, bagikan tautan baru karena tautan lama tidak ikut diperbarui. Jangan memasukkan data sensitif.

Gunakan URL foto dan file audio publik yang diizinkan dan dapat dibuka oleh pengunjung. Konfirmasi kehadiran membuka WhatsApp; website ini belum memiliki database RSVP.
