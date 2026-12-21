- Progress Mingguan (Weekly Progress)

### 🗓️ Minggu 6 

- **Inisialisasi Proyek Backend** (`b28e12f`, `812c9be`, `eed5fd0`, `a569ad2`, `77f1393`): Menyiapkan `.gitignore`, `.env.example`, dan `package.json` dengan skrip `start` dan `dev`, serta dependensi `express`, `mysql2`, `jsonwebtoken`, `bcrypt`, `cors`, `dotenv`, dan `nodemon`.
- **Skema Database & Seed Petugas** (`a53e040`, `f91ad7b`): Menyusun `database/schema.sql` untuk lima tabel (`users`, `jenis_sampah`, `hadiah`, `setoran`, `penukaran`) beserta relasi *foreign key*, serta `database/seed.sql` untuk akun petugas awal.
- **Koneksi MySQL & Server Express** (`537ef1e`, `247e11e`): Membuat koneksi *pool* pada `src/config/db.js` dan server dengan endpoint `/api/health`.
- **Autentikasi** (`b55adeb`, `5301767`, `cd1f28c`, `d2ae55e`, `66ba9b4`, `ee87773`): Membuat register dengan *hash* `bcrypt`, login dengan *access* dan *refresh token*, serta refresh dan logout.
- **Middleware Hak Akses** (`6182f23`, `0b5a7e0`, `e999d0f`): Membuat `verifyToken`, `onlyPetugas`, dan `onlyWarga`, serta endpoint tes sementara.
- **Jenis Sampah** (`6906634`, `1ee551b`, `2a275ad`, `93cefa2`, `3ae1e3c`): Membuat fitur lihat, cari, tambah, ubah, dan hapus dengan validasi.
- **Hadiah** (`c6a35cd`, `cf7b716`, `e9f7ff2`): Membuat fitur lihat, cari, tambah, ubah, dan hapus dengan pembatasan peran.
- **Data Warga** (`df0543a`, `9eee0f4`, `f6b8331`): Membuat fitur lihat, cari, tambah, ubah, dan hapus khusus petugas.
- **Setoran Sampah** (`12ca6e3`, `f008bf1`, `fca8f34`, `e55b438`, `91d8546`): Membuat pencatatan setoran dengan hitung poin otomatis, serta ubah dan hapus dengan penyesuaian saldo poin.
- **Penukaran Poin** (`fb2bd65`, `d49c720`, `a84d98f`, `6397436`, `715c8c2`): Membuat penukaran poin dengan validasi saldo dan stok, ubah status dengan pengembalian poin dan stok, serta hapus catatan.
