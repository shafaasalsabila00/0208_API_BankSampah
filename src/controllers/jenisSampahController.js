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

exports.create = async (req, res) => {
  try {
    const { nama, poin_per_kg, deskripsi } = req.body;

    if (!nama || poin_per_kg === undefined || poin_per_kg === '') {
      return res.status(400).json({ message: 'Nama dan poin per kg wajib diisi.' });
    }
    if (!Number.isInteger(Number(poin_per_kg)) || Number(poin_per_kg) <= 0) {
      return res.status(400).json({ message: 'Poin per kg harus berupa angka bulat positif.' });
    }

    const [existing] = await pool.query('SELECT id FROM jenis_sampah WHERE nama = ?', [nama]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Nama jenis sampah sudah ada.' });
    }

    const [result] = await pool.query(
      'INSERT INTO jenis_sampah (nama, poin_per_kg, deskripsi) VALUES (?, ?, ?)',
      [nama, Number(poin_per_kg), deskripsi || null]
    );

    return res.status(201).json({
      message: 'Jenis sampah berhasil ditambahkan.',
      data: { id: result.insertId, nama, poin_per_kg: Number(poin_per_kg), deskripsi: deskripsi || null },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, poin_per_kg, deskripsi } = req.body;

    if (!nama || poin_per_kg === undefined || poin_per_kg === '') {
      return res.status(400).json({ message: 'Nama dan poin per kg wajib diisi.' });
    }
    if (!Number.isInteger(Number(poin_per_kg)) || Number(poin_per_kg) <= 0) {
      return res.status(400).json({ message: 'Poin per kg harus berupa angka bulat positif.' });
    }

    const [found] = await pool.query('SELECT id FROM jenis_sampah WHERE id = ?', [id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Jenis sampah tidak ditemukan.' });
    }

    const [kembar] = await pool.query(
      'SELECT id FROM jenis_sampah WHERE nama = ? AND id <> ?',
      [nama, id]
    );
    if (kembar.length > 0) {
      return res.status(409).json({ message: 'Nama jenis sampah sudah ada.' });
    }

    await pool.query(
      'UPDATE jenis_sampah SET nama = ?, poin_per_kg = ?, deskripsi = ? WHERE id = ?',
      [nama, Number(poin_per_kg), deskripsi || null, id]
    );

    return res.status(200).json({ message: 'Jenis sampah berhasil diubah.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;

    const [found] = await pool.query('SELECT id FROM jenis_sampah WHERE id = ?', [id]);
    if (found.length === 0) {
      return res.status(404).json({ message: 'Jenis sampah tidak ditemukan.' });
    }

    const [dipakai] = await pool.query(
      'SELECT id FROM setoran WHERE jenis_sampah_id = ? LIMIT 1',
      [id]
    );
    if (dipakai.length > 0) {
      return res.status(409).json({
        message: 'Jenis sampah tidak dapat dihapus karena sudah dipakai pada transaksi setoran.',
      });
    }

    await pool.query('DELETE FROM jenis_sampah WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Jenis sampah berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};