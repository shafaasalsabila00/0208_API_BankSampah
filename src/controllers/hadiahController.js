const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;

    let sql = 'SELECT id, nama, poin_dibutuhkan, stok FROM hadiah';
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

exports.create = async (req, res) => {
  try {
    const { nama, poin_dibutuhkan, stok } = req.body;

    if (!nama || poin_dibutuhkan === undefined || poin_dibutuhkan === '' || stok === undefined || stok === '') {
      return res.status(400).json({ message: 'Nama, poin dibutuhkan, dan stok wajib diisi.' });
    }
    if (!Number.isInteger(Number(poin_dibutuhkan)) || Number(poin_dibutuhkan) <= 0) {
      return res.status(400).json({ message: 'Poin dibutuhkan harus berupa angka bulat positif.' });
    }
    if (!Number.isInteger(Number(stok)) || Number(stok) < 0) {
      return res.status(400).json({ message: 'Stok harus berupa angka bulat 0 atau lebih.' });
    }

    const [result] = await pool.query(
      'INSERT INTO hadiah (nama, poin_dibutuhkan, stok) VALUES (?, ?, ?)',
      [nama, Number(poin_dibutuhkan), Number(stok)]
    );

    return res.status(201).json({
      message: 'Hadiah berhasil ditambahkan.',
      data: { id: result.insertId, nama, poin_dibutuhkan: Number(poin_dibutuhkan), stok: Number(stok) },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, poin_dibutuhkan, stok } = req.body;

    if (!nama || poin_dibutuhkan === undefined || poin_dibutuhkan === '' || stok === undefined || stok === '') {
      return res.status(400).json({ message: 'Nama, poin dibutuhkan, dan stok wajib diisi.' });
    }
    if (!Number.isInteger(Number(poin_dibutuhkan)) || Number(poin_dibutuhkan) <= 0) {
      return res.status(400).json({ message: 'Poin dibutuhkan harus berupa angka bulat positif.' });
    }
    if (!Number.isInteger(Number(stok)) || Number(stok) < 0) {
      return res.status(400).json({ message: 'Stok harus berupa angka bulat 0 atau lebih.' });
    }

    const [found] = await pool.query('SELECT id FROM hadiah WHERE id = ?', [id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Hadiah tidak ditemukan.' });
    }

    await pool.query(
      'UPDATE hadiah SET nama = ?, poin_dibutuhkan = ?, stok = ? WHERE id = ?',
      [nama, Number(poin_dibutuhkan), Number(stok), id]
    );

    return res.status(200).json({ message: 'Hadiah berhasil diubah.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;

    const [found] = await pool.query('SELECT id FROM hadiah WHERE id = ?', [id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Hadiah tidak ditemukan.' });
    }

    const [dipakai] = await pool.query(
      'SELECT id FROM penukaran WHERE hadiah_id = ? LIMIT 1',
      [id]
    );
    if (dipakai.length > 0) {
      return res.status(409).json({
        message: 'Hadiah tidak dapat dihapus karena masih memiliki riwayat penukaran.',
      });
    }

    await pool.query('DELETE FROM hadiah WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Hadiah berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};