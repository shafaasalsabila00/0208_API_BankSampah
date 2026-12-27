USE db_banksampah;

-- Akun petugas awal. Password: rahasia123 (disimpan sebagai hash bcrypt)
INSERT INTO users (nama, email, password_hash, role, no_telepon, alamat, saldo_poin)
VALUES (
  'Petugas Bank Sampah',
  'petugas@banksampah.com',
  '$2b$10$6zQ3z3Lq1EIjLd.pOyPA3uKdmtUz10i6KVRnkg73RniiMd0lglb0m',
  'petugas',
  '081234567890',
  'Kantor Bank Sampah',
  0
);