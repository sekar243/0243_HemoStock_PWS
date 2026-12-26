## Progress Mingguan

Berikut progress pengerjaan backend HemoStock berdasarkan riwayat commit:

### 📅 Minggu 1 (26 - 27 Desember 2026)

- **Inisialisasi project** (`d7bf6de`, `45e49c0`, `13dbcf6`): membuat `package.json`, memasang dependensi, dan menambahkan `.gitignore`.
- **Pembuatan database awal** (`182506d`, `cd98243`, `3d8e14d`, `acdbec5`): membuat lima tabel, yaitu pengguna, golongan darah, lokasi penyimpanan, sumber darah, dan kantong darah. Pada tahap ini database masih menggunakan MySQL.
- **Pembuatan model awal** (`549e171`, `c9e9cbb`, `20c6039`, `d0de5d4`): membuat model dan relasi antar tabel menggunakan Sequelize.
- **Token, middleware, dan validasi awal** (`0d2a1c4`, `2c30755`, `c2908e7`, `93ec305`, `347c40f`, `aa07bfc`, `7d356da`, `ecfd061`): membuat token JWT, pengecekan login, dan validasi input.
- **Perubahan struktur folder** (`8f6ef9d`, `5d8a013`): mengganti folder `src` menjadi `config`, `controllers`, `middleware`, `models`, dan `routes`.
- **Perpindahan ke PostgreSQL** (`0c5cdc2`, `55f3611`, `397d7be`, `7135930`): mengganti `mysql2` dengan `pg` sesuai ketentuan project. Tabel dan akun Admin pertama dibuat otomatis saat aplikasi terhubung ke database.
- **Pembaruan model** (`1222caf`, `7bd9e42`, `5ad5882`, `48c8805`, `a5281e7`, `dfa2a7f`): memisahkan setiap model ke file sendiri dan mengatur agar data yang masih digunakan kantong darah tidak dapat dihapus.
- **Fungsi token dan tanggal** (`0ac8cb2`, `b85f43c`): membuat access token, refresh token, dan fungsi pengecekan tanggal.
- **Middleware** (`af5723f`, `bfad70e`, `9d3b3f3`): membuat pengecekan token, pembatasan akses khusus Admin, dan penanganan error.
- **Validasi input** (`122f948`, `180a377`, `4293ec7`, `7e8e79c`): menambahkan validasi untuk registrasi, login, kantong darah, pengguna, dan data pendukung.
- **Registrasi dan login** (`c189c09`): membuat fitur registrasi, login, dan refresh token. Akun hasil registrasi otomatis menjadi Petugas.
- **Dashboard** (`97aad1d`): menampilkan total kantong darah, jumlah per golongan, serta kantong yang mendekati dan melewati tanggal kedaluwarsa.
- **CRUDS golongan, lokasi, dan sumber darah** (`d5b2746`, `58d739c`, `e8d7716`): membuat fitur tambah, lihat, ubah, hapus, dan cari.
- **CRUDS kantong darah** (`caa1be9`): menambahkan pencarian berdasarkan kode serta filter golongan dan lokasi. Status otomatis menjadi Kedaluwarsa jika tanggalnya sudah lewat.
- **CRUDS pengguna** (`8e4fde5`): membuat pengelolaan akun khusus Admin. Admin tidak dapat menghapus akunnya sendiri.
- **Endpoint dan server** (`b032500`, `16900e5`): mengumpulkan semua endpoint di `routes/api.js` dan menjalankan server melalui `index.js`.
- **Swagger** (`a26e1b7`, `1761a95`, `2fb51be`, `87169e7`): membuat dokumentasi API yang dapat dibuka di `/api-docs`.
- **Deploy**: men-deploy backend ke Vercel dengan database Supabase.
