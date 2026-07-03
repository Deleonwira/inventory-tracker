const { getPool } = require('../config/database');

// ============================================================
// GET /api/klasifikasi
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search } = req.query;

    let sql = 'SELECT * FROM klasifikasi WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (kode LIKE ? OR nama LIKE ? OR deskripsi LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY kode ASC';
    const [rows] = await db.query(sql, params);
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/klasifikasi/:id
// ============================================================
exports.getById = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM klasifikasi WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Klasifikasi tidak ditemukan.' });
    }
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/klasifikasi
// ============================================================
exports.create = async (req, res, next) => {
  try {
    const db = getPool();
    const { kode, nama, deskripsi, retensi, induk_kode } = req.body;

    if (!kode || !nama) {
      return res.status(400).json({ error: 'Kode dan Nama wajib diisi.' });
    }

    const [result] = await db.query(
      'INSERT INTO klasifikasi (kode, nama, deskripsi, retensi, induk_kode) VALUES (?, ?, ?, ?, ?)',
      [kode, nama, deskripsi, retensi, induk_kode]
    );

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'CREATE', 'Klasifikasi Arsip', ?, ?, 'info')`,
      [req.user.name, `Menambah klasifikasi ${kode} - ${nama}`, req.ip]
    );

    const [newRow] = await db.query('SELECT * FROM klasifikasi WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newRow[0], message: 'Klasifikasi berhasil ditambahkan.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/klasifikasi/:id
// ============================================================
exports.update = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM klasifikasi WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Klasifikasi tidak ditemukan.' });
    }

    const { nama, deskripsi, retensi, induk_kode } = req.body;
    await db.query(
      'UPDATE klasifikasi SET nama = COALESCE(?, nama), deskripsi = COALESCE(?, deskripsi), retensi = COALESCE(?, retensi), induk_kode = COALESCE(?, induk_kode) WHERE id = ?',
      [nama, deskripsi, retensi, induk_kode, id]
    );

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'UPDATE', 'Klasifikasi Arsip', ?, ?, 'info')`,
      [req.user.name, `Mengubah klasifikasi ${existing[0].kode}`, req.ip]
    );

    const [updated] = await db.query('SELECT * FROM klasifikasi WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'Klasifikasi berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/klasifikasi/:id
// ============================================================
exports.delete = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM klasifikasi WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Klasifikasi tidak ditemukan.' });
    }

    await db.query('DELETE FROM klasifikasi WHERE id = ?', [id]);

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'DELETE', 'Klasifikasi Arsip', ?, ?, 'warning')`,
      [req.user.name, `Menghapus klasifikasi ${existing[0].kode}`, req.ip]
    );

    res.json({ message: 'Klasifikasi berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};
