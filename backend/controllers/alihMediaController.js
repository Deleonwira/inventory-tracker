const { getPool } = require('../config/database');

// ============================================================
// GET /api/alih-media
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search, status } = req.query;

    let sql = 'SELECT * FROM alih_media WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (no_dokumen LIKE ? OR judul_dokumen LIKE ? OR nama_file LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/alih-media/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM alih_media WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Data alih media tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/alih-media
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const { no_dokumen, judul_dokumen, nama_file, ukuran_file, tipe_file, tanggal_upload, status } = req.body;

    const [result] = await db.query(
      `INSERT INTO alih_media (no_dokumen, judul_dokumen, nama_file, ukuran_file, tipe_file, tanggal_upload, status, petugas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [no_dokumen, judul_dokumen, nama_file, ukuran_file, tipe_file, tanggal_upload, status || 'Belum', req.user.name]
    );

    if (nama_file) {
      await db.query(
        `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'UPLOAD', 'Alih Media Digital', ?, ?, 'info')`,
        [req.user.name, `Upload file ${nama_file}`, req.ip]
      );
    }

    const [newRow] = await db.query('SELECT * FROM alih_media WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newRow[0], message: 'Data alih media berhasil ditambahkan.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/alih-media/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM alih_media WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data alih media tidak ditemukan.' });
    }

    const fields = ['no_dokumen', 'judul_dokumen', 'nama_file', 'ukuran_file', 'tipe_file', 'tanggal_upload', 'status', 'petugas'];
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
    await db.query(`UPDATE alih_media SET ${updates.join(', ')} WHERE id = ?`, params);

    const [updated] = await db.query('SELECT * FROM alih_media WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Data alih media berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/alih-media/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM alih_media WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data alih media tidak ditemukan.' });
    }

    await db.query('DELETE FROM alih_media WHERE id = ?', [id]);
    res.json({ message: 'Data alih media berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};
