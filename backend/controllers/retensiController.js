const { getPool } = require('../config/database');

// ============================================================
// GET /api/retensi
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search, status } = req.query;

    let sql = 'SELECT * FROM retensi WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (no_dokumen LIKE ? OR judul_dokumen LIKE ? OR klasifikasi LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY tanggal_expired ASC';
    const [rows] = await db.query(sql, params);

    // Recalculate sisa_hari dynamically
    const today = new Date();
    const data = rows.map(row => {
      if (row.tanggal_expired) {
        const expired = new Date(row.tanggal_expired);
        const diffTime = expired.getTime() - today.getTime();
        row.sisa_hari = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }
      return row;
    });

    res.json({ data });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/retensi/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM retensi WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Data retensi tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/retensi
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const { no_dokumen, judul_dokumen, klasifikasi, masa_retensi, tanggal_masuk, tanggal_expired, status } = req.body;

    const [result] = await db.query(
      `INSERT INTO retensi (no_dokumen, judul_dokumen, klasifikasi, masa_retensi, tanggal_masuk, tanggal_expired, status, sisa_hari)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [no_dokumen, judul_dokumen, klasifikasi, masa_retensi, tanggal_masuk, tanggal_expired, status || 'Aktif', 0]
    );

    const [newRow] = await db.query('SELECT * FROM retensi WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newRow[0], message: 'Data retensi berhasil ditambahkan.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/retensi/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM retensi WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data retensi tidak ditemukan.' });
    }

    const fields = ['no_dokumen', 'judul_dokumen', 'klasifikasi', 'masa_retensi', 'tanggal_masuk', 'tanggal_expired', 'status'];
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
    await db.query(`UPDATE retensi SET ${updates.join(', ')} WHERE id = ?`, params);

    // If disposal
    if (req.body.status === 'Disposed') {
      await db.query(
        `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'DELETE', 'Retensi & Disposal', ?, ?, 'warning')`,
        [req.user.name, `Disposal arsip ${existing[0].no_dokumen}`, req.ip]
      );
    }

    const [updated] = await db.query('SELECT * FROM retensi WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Data retensi berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/retensi/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM retensi WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data retensi tidak ditemukan.' });
    }

    await db.query('DELETE FROM retensi WHERE id = ?', [id]);

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'DELETE', 'Retensi & Disposal', ?, ?, 'warning')`,
      [req.user.name, `Menghapus arsip expired ${existing[0].no_dokumen}`, req.ip]
    );

    res.json({ message: 'Data retensi berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};
