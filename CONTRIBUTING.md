# Contributing

Terima kasih sudah membantu membuat Stellar lebih mudah dipahami pemula Indonesia.

## Sebelum mulai

1. Pilih issue yang belum dikerjakan orang lain.
2. Tulis komentar bahwa kamu ingin mengambil issue tersebut.
3. Tunggu maintainer menugaskan issue sebelum mulai, terutama saat Drips Wave berjalan.
4. Satu pull request sebaiknya menyelesaikan satu issue.

## Menjalankan proyek

Butuh Node.js 20 atau lebih baru.

```bash
npm test
npm run check
npm start
```

Buka `http://localhost:3000`.

## Aturan keamanan

- Jangan memasukkan seed phrase, private key, token, kata sandi, atau data pribadi ke kode, issue, pull request, tangkapan layar, dan contoh pengujian.
- Gunakan alamat publik dan data contoh yang aman.
- Jangan menambahkan fitur yang meminta pengguna menandatangani transaksi tanpa pembahasan keamanan terlebih dahulu.
- Jelaskan risiko jaringan, penerbit aset, memo, dan minimum deposit pada fitur pencairan.

## Kualitas pull request

- Jelaskan masalah dan perubahan yang dibuat.
- Tambahkan atau perbarui tes untuk logika baru.
- Jalankan `npm test` dan `npm run check`.
- Gunakan bahasa Indonesia sederhana untuk teks pengguna.
- Jangan mengubah file yang tidak berhubungan dengan issue.

## Tingkat kesulitan issue

Maintainer menentukan tingkat kesulitan akhir. Panduan awal:

- **Trivial, 100 poin:** perubahan kecil yang jelas dan mudah diverifikasi.
- **Medium, 150 poin:** fitur atau perbaikan menengah dengan tes.
- **High, 200 poin:** fitur besar, integrasi, atau perubahan arsitektur yang terukur.
