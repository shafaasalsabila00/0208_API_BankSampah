const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { search, tanggal } = req.query;

    let sql = `
      SELECT s.id, s.user_id, u.nama AS nama_warga, s.jenis_sampah_id,
             j.nama AS nama_jenis_sampah, s.berat_kg, s.poin_didapat,
             s.foto_bukti, s.tanggal
      FROM setoran s
      JOIN users u ON u.id = s.user_id
      JOIN jenis_sampah j ON j.id = s.jenis_sampah_id
      WHERE 1 = 1`;
    const params = [];

    if (req.user.role === 'warga') {
      sql += ' AND s.user_id = ?';
      params.push(req.user.id);
    }

    if (search) {
      sql += ' AND u.nama LIKE ?';
      params.push(`%${search}%`);
    }

    if (tanggal) {
      sql += ' AND s.tanggal = ?';
      params.push(tanggal);
    }

    sql += ' ORDER BY s.tanggal DESC, s.id DESC';

    const [rows] = await pool.query(sql, params);
    return res.status(200).json({ data: rows });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { user_id, jenis_sampah_id, berat_kg, tanggal, foto_bukti } = req.body;

    if (!user_id || !jenis_sampah_id || berat_kg === undefined || berat_kg === '' || !tanggal) {
      return res.status(400).json({
        message: 'Warga, jenis sampah, berat, dan tanggal wajib diisi.',
      });
    }
    if (isNaN(Number(berat_kg)) || Number(berat_kg) <= 0) {
      return res.status(400).json({ message: 'Berat harus berupa angka lebih dari 0.' });
    }

    await conn.beginTransaction();

    const [warga] = await conn.query(
      "SELECT id FROM users WHERE id = ? AND role = 'warga' FOR UPDATE",
      [user_id]
    );
    if (warga.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Warga tidak ditemukan.' });
    }

    const [jenis] = await conn.query(
      'SELECT poin_per_kg FROM jenis_sampah WHERE id = ?',
      [jenis_sampah_id]
    );
    if (jenis.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Jenis sampah tidak ditemukan.' });
    }

    const berat = Number(berat_kg);
    const poin = Math.round(berat * jenis[0].poin_per_kg);

    const [result] = await conn.query(
      'INSERT INTO setoran (user_id, jenis_sampah_id, berat_kg, poin_didapat, foto_bukti, tanggal) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id, jenis_sampah_id, berat, poin, foto_bukti || null, tanggal]
    );

    await conn.query('UPDATE users SET saldo_poin = saldo_poin + ? WHERE id = ?', [poin, user_id]);

    await conn.commit();

    return res.status(201).json({
      message: 'Setoran berhasil dicatat.',
      data: { id: result.insertId, poin_didapat: poin },
    });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    conn.release();
  }
};

exports.update = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const { jenis_sampah_id, berat_kg, tanggal, foto_bukti } = req.body;

    if (!jenis_sampah_id || berat_kg === undefined || berat_kg === '' || !tanggal) {
      return res.status(400).json({
        message: 'Jenis sampah, berat, dan tanggal wajib diisi.',
      });
    }
    if (isNaN(Number(berat_kg)) || Number(berat_kg) <= 0) {
      return res.status(400).json({ message: 'Berat harus berupa angka lebih dari 0.' });
    }

    await conn.beginTransaction();

    const [lama] = await conn.query(
      'SELECT user_id, poin_didapat FROM setoran WHERE id = ? FOR UPDATE',
      [id]
    );
    if (lama.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Setoran tidak ditemukan.' });
    }

    const [jenis] = await conn.query(
      'SELECT poin_per_kg FROM jenis_sampah WHERE id = ?',
      [jenis_sampah_id]
    );
    if (jenis.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Jenis sampah tidak ditemukan.' });
    }

    const [warga] = await conn.query(
      'SELECT saldo_poin FROM users WHERE id = ? FOR UPDATE',
      [lama[0].user_id]
    );

    const poinBaru = Math.round(Number(berat_kg) * jenis[0].poin_per_kg);
    const selisih = poinBaru - lama[0].poin_didapat;

    if (warga[0].saldo_poin + selisih < 0) {
      await conn.rollback();
      return res.status(400).json({
        message: 'Perubahan ditolak karena saldo poin warga akan menjadi negatif.',
      });
    }

    await conn.query(
      'UPDATE setoran SET jenis_sampah_id = ?, berat_kg = ?, poin_didapat = ?, foto_bukti = ?, tanggal = ? WHERE id = ?',
      [jenis_sampah_id, Number(berat_kg), poinBaru, foto_bukti || null, tanggal, id]
    );

    await conn.query('UPDATE users SET saldo_poin = saldo_poin + ? WHERE id = ?', [
      selisih,
      lama[0].user_id,
    ]);

    await conn.commit();

    return res.status(200).json({
      message: 'Setoran berhasil diubah.',
      data: { id: Number(id), poin_didapat: poinBaru },
    });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    conn.release();
  }
};

exports.remove = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;

    await conn.beginTransaction();

    const [lama] = await conn.query(
      'SELECT user_id, poin_didapat FROM setoran WHERE id = ? FOR UPDATE',
      [id]
    );
    if (lama.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Setoran tidak ditemukan.' });
    }

    const [warga] = await conn.query(
      'SELECT saldo_poin FROM users WHERE id = ? FOR UPDATE',
      [lama[0].user_id]
    );

    if (warga[0].saldo_poin < lama[0].poin_didapat) {
      await conn.rollback();
      return res.status(400).json({
        message: 'Setoran tidak dapat dihapus karena saldo poin warga tidak mencukupi.',
      });
    }

    await conn.query('DELETE FROM setoran WHERE id = ?', [id]);
    await conn.query('UPDATE users SET saldo_poin = saldo_poin - ? WHERE id = ?', [
      lama[0].poin_didapat,
      lama[0].user_id,
    ]);

    await conn.commit();

    return res.status(200).json({ message: 'Setoran berhasil dihapus.' });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    conn.release();
  }
};