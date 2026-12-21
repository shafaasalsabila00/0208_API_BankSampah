const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;

    let sql = `
      SELECT p.id, p.user_id, u.nama AS nama_warga, p.hadiah_id,
             h.nama AS nama_hadiah, p.poin_dipakai, p.status, p.tanggal
      FROM penukaran p
      JOIN users u ON u.id = p.user_id
      JOIN hadiah h ON h.id = p.hadiah_id
      WHERE 1 = 1`;
    const params = [];

    if (req.user.role === 'warga') {
      sql += ' AND p.user_id = ?';
      params.push(req.user.id);
    }

    if (search) {
      sql += ' AND (u.nama LIKE ? OR h.nama LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY p.tanggal DESC, p.id DESC';

    const [rows] = await pool.query(sql, params);
    return res.status(200).json({ data: rows });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { hadiah_id } = req.body;
    const userId = req.user.id;

    if (!hadiah_id) {
      return res.status(400).json({ message: 'Hadiah wajib dipilih.' });
    }

    await conn.beginTransaction();

    const [hadiah] = await conn.query(
      'SELECT poin_dibutuhkan, stok FROM hadiah WHERE id = ? FOR UPDATE',
      [hadiah_id]
    );
    if (hadiah.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Hadiah tidak ditemukan.' });
    }

    const [warga] = await conn.query(
      'SELECT saldo_poin FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );

    if (hadiah[0].stok <= 0) {
      await conn.rollback();
      return res.status(400).json({ message: 'Stok hadiah habis.' });
    }
    if (warga[0].saldo_poin < hadiah[0].poin_dibutuhkan) {
      await conn.rollback();
      return res.status(400).json({ message: 'Saldo poin tidak mencukupi.' });
    }

    await conn.query('UPDATE users SET saldo_poin = saldo_poin - ? WHERE id = ?', [
      hadiah[0].poin_dibutuhkan,
      userId,
    ]);
    await conn.query('UPDATE hadiah SET stok = stok - 1 WHERE id = ?', [hadiah_id]);

    const [result] = await conn.query(
      "INSERT INTO penukaran (user_id, hadiah_id, poin_dipakai, status, tanggal) VALUES (?, ?, ?, 'pending', CURDATE())",
      [userId, hadiah_id, hadiah[0].poin_dibutuhkan]
    );

    await conn.commit();

    return res.status(201).json({
      message: 'Penukaran berhasil diajukan.',
      data: {
        id: result.insertId,
        poin_dipakai: hadiah[0].poin_dibutuhkan,
        saldo_poin: warga[0].saldo_poin - hadiah[0].poin_dibutuhkan,
      },
    });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    conn.release();
  }
};

exports.updateStatus = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== 'selesai' && status !== 'dibatalkan') {
      return res.status(400).json({ message: "Status harus 'selesai' atau 'dibatalkan'." });
    }

    await conn.beginTransaction();

    const [rows] = await conn.query(
      'SELECT user_id, hadiah_id, poin_dipakai, status FROM penukaran WHERE id = ? FOR UPDATE',
      [id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Data penukaran tidak ditemukan.' });
    }

    const tukar = rows[0];
    if (tukar.status !== 'pending') {
      await conn.rollback();
      return res.status(400).json({
        message: 'Penukaran yang sudah selesai atau dibatalkan tidak dapat diproses ulang.',
      });
    }

    if (status === 'dibatalkan') {
      await conn.query('UPDATE users SET saldo_poin = saldo_poin + ? WHERE id = ?', [
        tukar.poin_dipakai,
        tukar.user_id,
      ]);
      await conn.query('UPDATE hadiah SET stok = stok + 1 WHERE id = ?', [tukar.hadiah_id]);
    }

    await conn.query('UPDATE penukaran SET status = ? WHERE id = ?', [status, id]);

    await conn.commit();

    return res.status(200).json({ message: `Status penukaran diubah menjadi ${status}.` });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    conn.release();
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query('SELECT status FROM penukaran WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Data penukaran tidak ditemukan.' });
    }
    if (rows[0].status === 'pending') {
      return res.status(400).json({
        message: 'Penukaran berstatus pending tidak dapat dihapus. Batalkan terlebih dahulu.',
      });
    }

    await pool.query('DELETE FROM penukaran WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Catatan penukaran berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};