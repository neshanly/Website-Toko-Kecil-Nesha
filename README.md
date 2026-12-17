# toko kecil nesha ♡

Starter website full-stack berbasis Next.js + Supabase, siap dikembangkan dan dideploy ke Vercel.

## Fitur yang tersedia
- Homepage pastel responsive.
- Dua section: Aplikasi Premium dan Joki Tugas.
- Filter kategori dan pencarian katalog.
- Keranjang gabungan dua jenis layanan.
- Checkout WhatsApp dengan pesan otomatis.
- Penyimpanan order ke Supabase sebelum membuka WhatsApp.
- Halaman admin `/admin` untuk login, melihat order, dan mengubah status.
- Rekap jumlah order dan pendapatan dari order berstatus Sudah Dibayar/Selesai.

## 1. Persiapan
Install Node.js LTS. Buat project Supabase baru.

Salin `.env.example` menjadi `.env.local`, lalu isi:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_WHATSAPP_NUMBER` (format internasional tanpa +, contoh 62812...)

## 2. Setup database
Di Supabase, buka SQL Editor, jalankan seluruh isi `supabase/schema.sql`.

Buat akun admin melalui Supabase Authentication > Users (email dan password). Halaman admin ada di `/admin`.

PENTING KEAMANAN:
Schema awal ini adalah starter. Sebelum menerima transaksi sungguhan, ubah policy agar hanya akun admin yang memiliki role khusus dapat membaca dan mengubah order. Jangan pernah menaruh `service_role` key di frontend atau variabel `NEXT_PUBLIC_*`.

## 3. Jalankan lokal
```bash
npm install
npm run dev
```
Buka http://localhost:3000

## 4. Deploy ke Vercel
1. Push folder project ini ke GitHub.
2. Login ke https://vercel.com dan pilih Add New > Project.
3. Import repository GitHub.
4. Framework akan terdeteksi sebagai Next.js.
5. Tambahkan tiga environment variables dari `.env.local` ke Vercel Project Settings > Environment Variables.
6. Deploy.
7. Setelah deploy, atur URL website di Supabase Authentication settings jika memakai redirect auth.

Alamat publik akan berbentuk `nama-project.vercel.app` (bukan `http.vercel.app`; domain `vercel.app` dimiliki platform dan subdomain dipilih sesuai nama project yang tersedia).

## 5. Isi katalog dan harga
Data katalog contoh berada di `lib/catalog.ts`. Harga produk sengaja belum diisi sehingga tampil sebagai "Tanya admin" atau penawaran. Ubah data tersebut sesuai harga dan paket bisnis yang benar.

## Catatan pengembangan
- Upload file tugas belum diimplementasikan pada starter ini. Tambahkan Supabase Storage bucket privat, validasi ukuran/tipe file, dan signed URL sebelum mengaktifkan upload untuk pelanggan.
- Pengelolaan produk/kategori dari admin dan ekspor Excel belum termasuk starter dasar ini; katalog saat ini dikelola melalui `lib/catalog.ts`.
- Pesanan custom dengan harga belum ditentukan tidak dijumlahkan ke total harga tetap.
- Checkout membutuhkan Supabase aktif. Dalam mode tanpa konfigurasi, sistem sengaja tidak mengklaim order berhasil disimpan.
- Pastikan policy RLS dan akses admin diperketat sebelum website dipublikasikan.
