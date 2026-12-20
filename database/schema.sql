CREATE DATABASE IF NOT EXISTS db_banksampah
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_banksampah;

CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('warga','petugas') NOT NULL DEFAULT 'warga',
  no_telepon VARCHAR(20) NULL,
  alamat VARCHAR(255) NULL,
  saldo_poin INT NOT NULL DEFAULT 0,
  refresh_token VARCHAR(500) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE jenis_sampah (
  id INT NOT NULL AUTO_INCREMENT,
  nama VARCHAR(80) NOT NULL,
  poin_per_kg INT NOT NULL,
  deskripsi TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_jenis_sampah_nama (nama)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hadiah (
  id INT NOT NULL AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  poin_dibutuhkan INT NOT NULL,
  stok INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE setoran (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  jenis_sampah_id INT NOT NULL,
  berat_kg DECIMAL(8,2) NOT NULL,
  poin_didapat INT NOT NULL,
  foto_bukti VARCHAR(255) NULL,
  tanggal DATE NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_setoran_user
    FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_setoran_jenis_sampah
    FOREIGN KEY (jenis_sampah_id) REFERENCES jenis_sampah(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE penukaran (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  hadiah_id INT NOT NULL,
  poin_dipakai INT NOT NULL,
  status ENUM('pending','selesai','dibatalkan') NOT NULL DEFAULT 'pending',
  tanggal DATE NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_penukaran_user
    FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_penukaran_hadiah
    FOREIGN KEY (hadiah_id) REFERENCES hadiah(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;