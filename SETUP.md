# VIEYD — panduan menyalakan website gratis

Website ini adalah starter project. File belum online sampai lu menghubungkan database dan menerbitkannya.

## Yang disiapkan
- Tampilan putih dan responsif.
- Pengunjung bisa melihat daftar video dan membuka link video.
- Login admin dan upload hanya untuk satu akun admin.
- Penyimpanan video menggunakan Supabase Storage (kuota gratis terbatas).

## 1. Buat project Supabase
1. Buka https://supabase.com/ lalu daftar/login.
2. Buat project baru dengan paket Free.
3. Buka Project Settings > API.
4. Salin Project URL dan `anon` / publishable key.
5. Isi keduanya di file `config.js`. Jangan pernah menaruh `service_role` key di website.

## 2. Buat akun admin
1. Di Supabase buka Authentication > Users.
2. Tambahkan user dengan email dan password milik lu.
3. Salin UUID user tersebut.

## 3. Buat tabel, bucket, dan aturan keamanan
1. Buka SQL Editor di Supabase.
2. Buka file `setup.sql`.
3. Ganti setiap `ADMIN_USER_UUID` dengan UUID admin lu (diapit tanda petik tunggal tetap).
4. Jalankan SQL.
Aturan ini membuat semua orang bisa menonton, tetapi hanya UUID admin yang boleh upload atau menghapus video.

## 4. Terbitkan website gratis
Cara sederhana:
1. Buat akun GitHub.
2. Buat repository baru bernama `vieyd`.
3. Upload seluruh file project ini ke repository.
4. Buka Settings > Pages, pilih Deploy from a branch, pilih `main` dan folder `/root`, lalu Save.
5. GitHub akan memberi alamat gratis seperti `username.github.io/vieyd`.

Alternatif: deploy folder ini melalui Netlify atau Cloudflare Pages. Paket gratis dan ketentuannya dapat berubah.

## Batas dan catatan penting
- Batas upload awal di aplikasi ini 50 MB per video.
- Kuota storage dan bandwidth gratis terbatas; jika habis, upload atau pemutaran dapat berhenti sampai kuota pulih/upgrade.
- Jangan upload konten yang melanggar hukum atau hak cipta.
- Gunakan password admin yang kuat dan jangan bagikan.
- Domain `vieyd.com` tidak termasuk; domain itu berbayar. Untuk sekarang gunakan subdomain gratis.
- Project Supabase gratis dapat memiliki batas penggunaan dan kebijakan jeda untuk project tidak aktif; cek ketentuan terbaru Supabase.
