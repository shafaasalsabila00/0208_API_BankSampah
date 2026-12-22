const pool = require('../config/db');

exports.getProfil = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nama, email, role, no_telepon, alamat, saldo_poin FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    }
    return res.status(200).json({ data: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};