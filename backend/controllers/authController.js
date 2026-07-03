const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getPool } = require('../config/database');

// ============================================================
// POST /api/auth/login
// ============================================================
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username dan password wajib diisi.' });
    }

    const db = getPool();
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    const user = rows[0];

    if (user.status === 'Nonaktif') {
      return res.status(403).json({ error: 'Akun Anda sudah dinonaktifkan.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Log failed login attempt
      await db.query(
        `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity)
         VALUES (?, 'LOGIN_FAILED', 'Autentikasi', ?, ?, 'danger')`,
        ['Unknown', `Percobaan login gagal (username: ${username})`, req.ip]
      );
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Log successful login
    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity)
       VALUES (?, 'LOGIN', 'Autentikasi', 'Login berhasil', ?, 'info')`,
      [user.name, req.ip]
    );

    const userData = {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      email: user.email,
    };

    res.json({ token, user: userData });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/auth/me
// ============================================================
exports.me = async (req, res) => {
  res.json({ user: req.user });
};

// ============================================================
// POST /api/auth/logout
// ============================================================
exports.logout = async (req, res, next) => {
  try {
    const db = getPool();
    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, ip, severity)
       VALUES (?, 'LOGOUT', 'Autentikasi', 'Logout berhasil', ?, 'info')`,
      [req.user.name, req.ip]
    );
    res.json({ message: 'Logout berhasil.' });
  } catch (error) {
    next(error);
  }
};
