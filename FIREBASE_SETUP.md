# Mengaktifkan akun dan penyimpanan online JanjiKita

Fitur akun dan simpan online sudah tersedia di antarmuka, tetapi belum akan aktif sebelum konfigurasi Firebase milik pemilik website dimasukkan.

## 1. Buat project Firebase
1. Buka https://console.firebase.google.com/ lalu buat project baru, misalnya `janjikita`.
2. Tambahkan aplikasi Web (ikon `</>`) dan salin konfigurasi web Firebase.
3. Buka Authentication > Sign-in method, aktifkan Email/Password.
4. Buka Firestore Database, lalu buat database.

## 2. Pasang konfigurasi ke website
Di repositori GitHub `abdulazis0000123-star/undangan`, buka `index.html`.
Cari bagian:
```js
const FIREBASE_CONFIG={apiKey:"",authDomain:"",projectId:"",appId:""};
```
Isi nilai dari Firebase Web App Config, contoh bentuknya:
```js
const FIREBASE_CONFIG={
  apiKey:"API_KEY_DARI_FIREBASE",
  authDomain:"PROJECT_ID.firebaseapp.com",
  projectId:"PROJECT_ID",
  appId:"APP_ID_DARI_FIREBASE"
};
```
Jangan menaruh service account key atau private key di website.

## 3. Pasang aturan keamanan Firestore
Di Firebase Console > Firestore Database > Rules, salin seluruh isi file `firestore.rules` pada repositori ini, lalu klik Publish.

Aturan ini hanya mengizinkan pengguna yang login membaca dan mengubah koleksi undangan miliknya sendiri di `users/{uid}/invites`.

## 4. Uji
1. Buka website JanjiKita dan muat ulang.
2. Tekan Masuk / Daftar, lalu buat akun dengan email dan kata sandi.
3. Buat undangan, lanjut ke tahap Bagikan, lalu tekan Simpan di perangkat (saat login, tombol ini menyimpan ke Firestore).
4. Buka Undangan Saya untuk melihat daftar undangan dari akun.

## Catatan
- Sampai konfigurasi Firebase diisi dan rules dipublikasikan, akun/cloud save belum aktif. Website masih menyediakan penyimpanan lokal browser.
- Link undangan publik saat ini membawa data undangan di parameter URL. Jangan masukkan data pribadi atau informasi sensitif ke undangan publik.
- Foto publik harus menggunakan URL yang dapat diakses pengunjung.
