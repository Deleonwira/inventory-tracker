const { getPool } = require('../config/database');

// ============================================================
// GET /api/alih-lokasi
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search } = req.query;

    let sql = 'SELECT * FROM alih_lokasi WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (no_alih_lokasi LIKE ? OR judul_dokumen LIKE ? OR lokasi_asal LIKE ? OR lokasi_tujuan LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    sql += ' ORDER BY tanggal DESC';
    const [rows] = await db.query(sql, params);
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/alih-lokasi/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM alih_lokasi WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Data alih lokasi tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/alih-lokasi
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const { no_alih_lokasi, no_dokumen, judul_dokumen, lokasi_asal, lokasi_tujuan, tanggal, alasan, status } = req.body;

    if (!no_alih_lokasi) {
      return res.status(400).json({ error: 'No. Alih Lokasi wajib diisi.' });
    }

    const [result] = await db.query(
      `INSERT INTO alih_lokasi (no_alih_lokasi, no_dokumen, judul_dokumen, lokasi_asal, lokasi_tujuan, tanggal, alasan, petugas, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [no_alih_lokasi, no_dokumen, judul_dokumen, lokasi_asal, lokasi_tujuan, tanggal || new Date(), alasan, req.user.name, status || 'Selesai']
    );

    // Update dokumen location if applicable
    if (no_dokumen && lokasi_tujuan) {
      await db.query('UPDATE dokumen SET lokasi = ? WHERE no_dokumen = ?', [lokasi_tujuan, no_dokumen]);
    }

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'MOVE', 'Alih Lokasi Arsip', ?, ?, 'info')`,
      [req.user.name, `Alih lokasi ${no_alih_lokasi}: ${lokasi_asal} → ${lokasi_tujuan}`, req.ip]
    );

    const [newRow] = await db.query('SELECT * FROM alih_lokasi WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newRow[0], message: 'Alih lokasi berhasil dicatat.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/alih-lokasi/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM alih_lokasi WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data alih lokasi tidak ditemukan.' });
    }

    const fields = ['no_dokumen', 'judul_dokumen', 'lokasi_asal', 'lokasi_tujuan', 'tanggal', 'alasan', 'status'];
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
    await db.query(`UPDATE alih_lokasi SET ${updates.join(', ')} WHERE id = ?`, params);

    const [updated] = await db.query('SELECT * FROM alih_lokasi WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Data alih lokasi berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/alih-lokasi/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM alih_lokasi WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data alih lokasi tidak ditemukan.' });
    }

    await db.query('DELETE FROM alih_lokasi WHERE id = ?', [id]);
    res.json({ message: 'Data alih lokasi berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};
