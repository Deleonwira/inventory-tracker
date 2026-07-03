const { getPool } = require('../config/database');

// ============================================================
// GET /api/pemeliharaan
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search, status } = req.query;

    let sql = 'SELECT * FROM pemeliharaan WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (kode LIKE ? OR lokasi LIKE ? OR jenis_pemeliharaan LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY tanggal_jadwal DESC';
    const [rows] = await db.query(sql, params);
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/pemeliharaan/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM pemeliharaan WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Data pemeliharaan tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/pemeliharaan
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const { kode, lokasi, jenis_pemeliharaan, tanggal_jadwal, tanggal_selesai, status, petugas, catatan } = req.body;

    if (!kode || !jenis_pemeliharaan) {
      return res.status(400).json({ error: 'Kode dan Jenis Pemeliharaan wajib diisi.' });
    }

    const [result] = await db.query(
      `INSERT INTO pemeliharaan (kode, lokasi, jenis_pemeliharaan, tanggal_jadwal, tanggal_selesai, status, petugas, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [kode, lokasi, jenis_pemeliharaan, tanggal_jadwal, tanggal_selesai, status || 'Terjadwal', petugas, catatan]
    );

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'CREATE', 'Pemeliharaan Arsip', ?, ?, 'info')`,
      [req.user.name, `Menambah jadwal pemeliharaan ${kode}`, req.ip]
    );

    const [newRow] = await db.query('SELECT * FROM pemeliharaan WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newRow[0], message: 'Jadwal pemeliharaan berhasil ditambahkan.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/pemeliharaan/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM pemeliharaan WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data pemeliharaan tidak ditemukan.' });
    }

    const fields = ['lokasi', 'jenis_pemeliharaan', 'tanggal_jadwal', 'tanggal_selesai', 'status', 'petugas', 'catatan'];
    const updates = [];
    const params = [];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(req.body[field]);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Tidak ada data yang diubah.' });
    }

    params.push(id);
    await db.query(`UPDATE pemeliharaan SET ${updates.join(', ')} WHERE id = ?`, params);

    const [updated] = await db.query('SELECT * FROM pemeliharaan WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Data pemeliharaan berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/pemeliharaan/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM pemeliharaan WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data pemeliharaan tidak ditemukan.' });
    }

    await db.query('DELETE FROM pemeliharaan WHERE id = ?', [id]);
    res.json({ message: 'Data pemeliharaan berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};
