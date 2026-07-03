const bcrypt = require('bcryptjs');
const { getPool } = require('../config/database');

// ============================================================
// Master Data: Lokasi
// ============================================================
exports.getLokasi = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM lokasi ORDER BY kode ASC');
    res.json({ data: rows });
  } catch (error) { next(error); }
};

exports.createLokasi = async (req, res, next) => {
  try {
    const db = getPool();
    const { nama } = req.body;
    if (!nama) return res.status(400).json({ error: 'Nama lokasi wajib diisi.' });
    await db.query('INSERT INTO lokasi (kode, nama) VALUES (?, ?)', [nama.replace(/\s+/g, '-'), nama]);
    res.status(201).json({ message: 'Lokasi berhasil ditambahkan.' });
  } catch (error) { next(error); }
};

exports.deleteLokasi = async (req, res, next) => {
  try {
    const db = getPool();
    await db.query('DELETE FROM lokasi WHERE id = ?', [req.params.id]);
    res.json({ message: 'Lokasi berhasil dihapus.' });
  } catch (error) { next(error); }
};

// ============================================================
// Master Data: Kategori
// ============================================================
exports.getKategori = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM kategori ORDER BY nama ASC');
    res.json({ data: rows });
  } catch (error) { next(error); }
};

exports.createKategori = async (req, res, next) => {
  try {
    const db = getPool();
    const { nama } = req.body;
    if (!nama) return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
    await db.query('INSERT INTO kategori (nama) VALUES (?)', [nama]);
    res.status(201).json({ message: 'Kategori berhasil ditambahkan.' });
  } catch (error) { next(error); }
};

exports.deleteKategori = async (req, res, next) => {
  try {
    const db = getPool();
    await db.query('DELETE FROM kategori WHERE id = ?', [req.params.id]);
    res.json({ message: 'Kategori berhasil dihapus.' });
  } catch (error) { next(error); }
};

// ============================================================
// Master Data: Divisi
// ============================================================
exports.getDivisi = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM divisi ORDER BY nama ASC');
    res.json({ data: rows });
  } catch (error) { next(error); }
};

exports.createDivisi = async (req, res, next) => {
  try {
    const db = getPool();
    const { nama } = req.body;
    if (!nama) return res.status(400).json({ error: 'Nama divisi wajib diisi.' });
    await db.query('INSERT INTO divisi (nama) VALUES (?)', [nama]);
    res.status(201).json({ message: 'Divisi berhasil ditambahkan.' });
  } catch (error) { next(error); }
};

exports.deleteDivisi = async (req, res, next) => {
  try {
    const db = getPool();
    await db.query('DELETE FROM divisi WHERE id = ?', [req.params.id]);
    res.json({ message: 'Divisi berhasil dihapus.' });
  } catch (error) { next(error); }
};

// ============================================================
// User Management
// ============================================================
exports.getUsers = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT id, username, name, role, email, status, created_at FROM users ORDER BY id ASC');
    res.json({ data: rows });
  } catch (error) { next(error); }
};

exports.createUser = async (req, res, next) => {
  try {
    const db = getPool();
    const { username, password, name, role, email } = req.body;

    if (!username || !password || !name) {
      return res.status(400).json({ error: 'Username, password, dan nama wajib diisi.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (username, password, name, role, email) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, name, role || 'viewer', email]
    );

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'CREATE', 'Pengaturan', ?, ?, 'info')`,
      [req.user.name, `Menambah user baru: ${username}`, req.ip]
    );

    const [newUser] = await db.query('SELECT id, username, name, role, email, status FROM users WHERE id = ?', [result.insertId]);
    res.status(201).json({ data: newUser[0], message: 'User berhasil ditambahkan.' });
  } catch (error) { next(error); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;
    const { name, email, role, status, password } = req.body;

    const updates = [];
    const params = [];

    if (name) { updates.push('name = ?'); params.push(name); }
    if (email) { updates.push('email = ?'); params.push(email); }
    if (role) { updates.push('role = ?'); params.push(role); }
    if (status) { updates.push('status = ?'); params.push(status); }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      updates.push('password = ?');
      params.push(hashed);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Tidak ada data yang diubah.' });
    }

    params.push(id);
    await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

    const [updated] = await db.query('SELECT id, username, name, role, email, status FROM users WHERE id = ?', [id]);
    res.json({ data: updated[0], message: 'User berhasil diperbarui.' });
  } catch (error) { next(error); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const db = getPool();
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan.' });
    }

    // Prevent deleting self
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: 'Tidak bisa menghapus akun sendiri.' });
    }

    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'User berhasil dihapus.' });
  } catch (error) { next(error); }
};

// ============================================================
// System Settings (key-value)
// ============================================================
exports.getSettings = async (req, res, next) => {
  try {
    const db = getPool();
    const { kategori } = req.query;

    let sql = 'SELECT * FROM pengaturan';
    const params = [];

    if (kategori) {
      sql += ' WHERE kategori = ?';
      params.push(kategori);
    }

    sql += ' ORDER BY kategori, `key`';
    const [rows] = await db.query(sql, params);

    // Group by kategori
    const grouped = {};
    for (const row of rows) {
      if (!grouped[row.kategori]) grouped[row.kategori] = {};
      grouped[row.kategori][row.key] = row.value;
    }

    res.json({ data: grouped, raw: rows });
  } catch (error) { next(error); }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const db = getPool();
    const { settings } = req.body; // Array of { key, value, kategori }

    if (!Array.isArray(settings)) {
      return res.status(400).json({ error: 'Format settings tidak valid.' });
    }

    for (const s of settings) {
      await db.query(
        'INSERT INTO pengaturan (`key`, value, kategori) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE value = ?, kategori = ?',
        [s.key, s.value, s.kategori, s.value, s.kategori]
      );
    }

    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity) VALUES (?, 'CONFIG', 'Pengaturan', ?, ?, 'warning')`,
      [req.user.name, `Mengubah ${settings.length} pengaturan`, req.ip]
    );

    res.json({ message: 'Pengaturan berhasil disimpan.' });
  } catch (error) { next(error); }
};
