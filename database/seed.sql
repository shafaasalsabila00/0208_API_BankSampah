USE db_banksampah;

-- Ganti GANTI_DENGAN_HASH_BCRYPT dengan hash bcrypt hasil buat-hash.js
INSERT INTO users (nama, email, password_hash, role, no_telepon, alamat, saldo_poin)
VALUES (
  'Petugas Bank Sampah',
  'petugas@banksampah.com',
  '$2b$10$x7GQziZ7dZy4qedueJyDeub8Vlj0t1NR3LnaHmtcgAxTX3wF6o6va',
  'petugas',
  '081234567890',
  'Kantor Bank Sampah',
  0
);