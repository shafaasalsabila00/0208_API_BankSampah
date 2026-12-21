const bcrypt = require('bcrypt');
const pool = require('../config/db');

const PASSWORD_AWAL = 'Warga123!';

exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;

    let sql =
      "SELECT id, nama, email, no_telepon, alamat, saldo_poin FROM users WHERE role = 'warga'";
    const params = [];

    if (search) {
      sql += ' AND nama LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY nama ASC';

    const [rows] = await pool.query(sql, params);
    return res.status(200).json({ data: rows });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nama, email, no_telepon, alamat } = req.body;

    if (!nama || !email) {
      return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const passwordHash = await bcrypt.hash(PASSWORD_AWAL, 10);

    const [result] = await pool.query(
      "INSERT INTO users (nama, email, password_hash, role, no_telepon, alamat) VALUES (?, ?, ?, 'warga', ?, ?)",
      [nama, email, passwordHash, no_telepon || null, alamat || null]
    );

    return res.status(201).json({
      message: 'Data warga berhasil ditambahkan.',
      data: { id: result.insertId, nama, email, no_telepon: no_telepon || null, alamat: alamat || null, saldo_poin: 0 },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, email, no_telepon, alamat } = req.body;

    if (!nama || !email) {
      return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
    }

    const [found] = await pool.query("SELECT id FROM users WHERE id = ? AND role = 'warga'", [id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Data warga tidak ditemukan.' });
    }

    const [kembar] = await pool.query('SELECT id FROM users WHERE email = ? AND id <> ?', [email, id]);
    if (kembar.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    await pool.query(
      'UPDATE users SET nama = ?, email = ?, no_telepon = ?, alamat = ? WHERE id = ?',
      [nama, email, no_telepon || null, alamat || null, id]
    );

    return res.status(200).json({ message: 'Data warga berhasil diubah.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;

    const [found] = await pool.query("SELECT id FROM users WHERE id = ? AND role = 'warga'", [id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Data warga tidak ditemukan.' });
    }

    const [adaSetoran] = await pool.query('SELECT id FROM setoran WHERE user_id = ? LIMIT 1', [id]);
    const [adaPenukaran] = await pool.query('SELECT id FROM penukaran WHERE user_id = ? LIMIT 1', [id]);
    if (adaSetoran.length > 0 || adaPenukaran.length > 0) {
      return res.status(409).json({
        message: 'Data warga tidak dapat dihapus karena sudah memiliki riwayat setoran atau penukaran.',
      });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Data warga berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};