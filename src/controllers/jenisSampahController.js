const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;

    let sql = 'SELECT id, nama, poin_per_kg, deskripsi FROM jenis_sampah';
    const params = [];

    if (search) {
      sql += ' WHERE nama LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY nama ASC';

    const [rows] = await pool.query(sql, params);
    return res.status(200).json({ data: rows });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};