const jwt = require('jsonwebtoken');
const { getPool } = require('../config/database');

// ============================================================
// JWT Authentication Middleware
// ============================================================
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const db = getPool();
    const [rows] = await db.query(
      'SELECT id, username, name, role, email, status FROM users WHERE id = ?',
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'User tidak ditemukan.' });
    }

    if (rows[0].status === 'Nonaktif') {
      return res.status(403).json({ error: 'Akun Anda sudah dinonaktifkan.' });
    }

    req.user = rows[0];
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token tidak valid.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token sudah expired. Silakan login ulang.' });
    }
    next(error);
  }
}

// ============================================================
// Role Authorization Middleware
// ============================================================
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Tidak terautentikasi.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Anda tidak memiliki akses untuk operasi ini.' });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
