const { getPool } = require('../config/database');

// ============================================================
// GET /api/audit-trail
// ============================================================
exports.getAll = async (req, res, next) => {
  try {
    const db = getPool();
    const { search, aksi, modul, severity, page = 1, limit = 50 } = req.query;

    let sql = 'SELECT * FROM audit_trail WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (user LIKE ? OR detail LIKE ? OR modul LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (aksi) {
      sql += ' AND aksi = ?';
      params.push(aksi);
    }
    if (modul) {
      sql += ' AND modul = ?';
      params.push(modul);
    }
    if (severity) {
      sql += ' AND severity = ?';
      params.push(severity);
    }

    sql += ' ORDER BY timestamp DESC';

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
