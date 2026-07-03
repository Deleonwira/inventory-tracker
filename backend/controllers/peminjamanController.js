const { getPool } = require('../config/database');

// ============================================================
// GET /api/peminjaman
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search, status, page = 1, limit = 50 } = req.query;

    let sql = 'SELECT * FROM peminjaman WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (no_peminjaman LIKE ? OR judul_dokumen LIKE ? OR peminjam LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';

    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countRows] = await db.query(countSql, params);
    const total = countRows[0].total;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [rows] = await db.query(sql, params);

    res.json({
      data: rows,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/peminjaman/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/peminjaman
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const { no_peminjaman, no_dokumen, judul_dokumen, peminjam, divisi, tanggal_pinjam, tanggal_kembali, tujuan } = req.body;

    if (!peminjam || !judul_dokumen) {
      return res.status(400).json({ error: 'Peminjam dan Dokumen wajib diisi.' });
    }

    // Auto-generate no_peminjaman if not provided
    let noPeminjaman = no_peminjaman;
    if (!noPeminjaman) {
      const [countRows] = await db.query('SELECT COUNT(*) as total FROM peminjaman');
      noPeminjaman = `PJM-${new Date().getFullYear()}-${String(countRows[0].total + 1).padStart(4, '0')}`;
    }

    const [result] = await db.query(
      `INSERT INTO peminjaman (no_peminjaman, no_dokumen, judul_dokumen, peminjam, divisi, tanggal_pinjam, tanggal_kembali, tujuan, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Dipinjam')`,
      [noPeminjaman, no_dokumen, judul_dokumen, peminjam, divisi, tanggal_pinjam || new Date(), tanggal_kembali, tujuan]
    );

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'BORROW', 'Peminjaman Arsip', ?, ?, 'info')`,
      [req.user.name, `Peminjaman ${noPeminjaman} oleh ${peminjam}`, req.ip]
    );

    const [newRow] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newRow[0], message: 'Peminjaman berhasil dicatat.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/peminjaman/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan.' });
    }

    const fields = ['no_dokumen', 'judul_dokumen', 'peminjam', 'divisi', 'tanggal_pinjam', 'tanggal_kembali', 'tanggal_dikembalikan', 'status', 'tujuan'];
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
    await db.query(`UPDATE peminjaman SET ${updates.join(', ')} WHERE id = ?`, params);

    // If returning the document
    if (req.body.status === 'Dikembalikan') {
      await db.query(
        `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'RETURN', 'Peminjaman Arsip', ?, ?, 'info')`,
        [req.user.name, `Pengembalian ${existing[0].no_peminjaman}`, req.ip]
      );
    }

    const [updated] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Peminjaman berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/peminjaman/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM peminjaman WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan.' });
    }

    await db.query('DELETE FROM peminjaman WHERE id = ?', [id]);
    res.json({ message: 'Peminjaman berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/peminjaman/stats
// ============================================================
exports.getStats = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Dipinjam' THEN 1 ELSE 0 END) as aktif,
        SUM(CASE WHEN status = 'Terlambat' THEN 1 ELSE 0 END) as terlambat,
        SUM(CASE WHEN status = 'Dikembalikan' THEN 1 ELSE 0 END) as dikembalikan
      FROM peminjaman
    `);
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};
