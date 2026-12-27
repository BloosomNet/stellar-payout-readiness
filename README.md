# Stellar Payout Readiness ID

Alat bantu berbahasa Indonesia untuk memeriksa apakah alamat Stellar siap menerima pembayaran USDC, lalu memahami langkah pencairan dengan aman.

> Status: pengembangan awal. Repositori ini disiapkan sebagai proyek open source untuk ekosistem Stellar.

## Masalah yang diselesaikan

Pengguna baru sering gagal menerima USDC di Stellar karena:

- akun belum aktif;
- saldo XLM tidak cukup untuk cadangan minimum;
- trustline USDC belum dibuat;
- USDC yang dipilih bukan terbitan Circle;
- alamat tujuan exchange membutuhkan memo atau tag;
- jaringan USDC tertukar, misalnya USDC Stellar dikirim sebagai USDC jaringan lain.

Alat ini membaca data publik Stellar dan menjelaskan hasilnya dengan bahasa sederhana. Alat ini tidak meminta seed phrase, private key, kata sandi, atau tanda tangan transaksi.

## Menjalankan secara lokal

Butuh Node.js 20 atau lebih baru.

```bash
npm test
npm start
```

Lalu buka `http://localhost:3000`.

## Keamanan

- Hanya alamat publik Stellar yang dimasukkan.
- Jangan pernah memasukkan seed phrase atau private key ke situs mana pun.
- Hasil pemeriksaan bersifat informasi, bukan jaminan pembayaran akan berhasil.
- Selalu cocokkan jaringan, aset, penerbit, alamat, dan memo sebelum mengirim dana.

## Kontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md). Backlog awal tersedia di [docs/ISSUE-BACKLOG.md](docs/ISSUE-BACKLOG.md).

## Lisensi

MIT. Lihat [LICENSE](LICENSE).
