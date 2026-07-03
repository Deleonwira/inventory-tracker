const { getPool } = require('../config/database');

// ============================================================
// GET /api/dokumen
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search, kategori, status, kerahasiaan, page = 1, limit = 50 } = req.query;

    let sql = 'SELECT * FROM dokumen WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (no_dokumen LIKE ? OR judul LIKE ? OR pengirim LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (kategori) {
      sql += ' AND kategori = ?';
      params.push(kategori);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (kerahasiaan) {
      sql += ' AND tingkat_kerahasiaan = ?';
      params.push(kerahasiaan);
    }

    sql += ' ORDER BY created_at DESC';

    // Count total
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countRows] = await db.query(countSql, params);
    const total = countRows[0].total;

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [rows] = await db.query(sql, params);

    res.json({
      data: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/dokumen/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM dokumen WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/dokumen
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const {
      no_dokumen, judul, pengirim, tanggal_terima, kategori,
      klasifikasi, tingkat_kerahasiaan, status, lokasi, ordner, keterangan,
    } = req.body;

    if (!no_dokumen || !judul) {
      return res.status(400).json({ error: 'No. Dokumen dan Judul wajib diisi.' });
    }

    const petugas = req.user.name;

    const [result] = await db.query(
      `INSERT INTO dokumen (no_dokumen, judul, pengirim, tanggal_terima, kategori, klasifikasi, tingkat_kerahasiaan, status, lokasi, ordner, keterangan, petugas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [no_dokumen, judul, pengirim, tanggal_terima || new Date(), kategori, klasifikasi, tingkat_kerahasiaan || 'Biasa', status || 'Aktif', lokasi, ordner, keterangan, petugas]
    );

    // Audit trail
    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity)
       VALUES (?, 'CREATE', 'Penerimaan Dokumen', ?, ?, 'info')`,
      [petugas, `Membuat dokumen baru ${no_dokumen}`, req.ip]
    );

    const [newDoc] = await db.query('SELECT * FROM dokumen WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newDoc[0], message: 'Dokumen berhasil ditambahkan.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/dokumen/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM dokumen WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
    }

    const fields = ['judul', 'pengirim', 'tanggal_terima', 'kategori', 'klasifikasi', 'tingkat_kerahasiaan', 'status', 'lokasi', 'ordner', 'keterangan'];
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
    await db.query(`UPDATE dokumen SET ${updates.join(', ')} WHERE id = ?`, params);

    // Audit trail
    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity)
       VALUES (?, 'UPDATE', 'Penerimaan Dokumen', ?, ?, 'info')`,
      [req.user.name, `Mengubah dokumen ${existing[0].no_dokumen}`, req.ip]
    );

    const [updated] = await db.query('SELECT * FROM dokumen WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Dokumen berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/dokumen/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM dokumen WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
    }

    await db.query('DELETE FROM dokumen WHERE id = ?', [id]);

    // Audit trail
    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity)
       VALUES (?, 'DELETE', 'Penerimaan Dokumen', ?, ?, 'warning')`,
      [req.user.name, `Menghapus dokumen ${existing[0].no_dokumen}`, req.ip]
    );

    res.json({ message: 'Dokumen berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};
