const { getPool } = require('../config/database');

// ============================================================
// GET /api/laporan
// ============================================================
exports.getLaporan = async (req, res, next) => {
  try {
    const db = getPool();
    const { tipe = 'dokumen', dari, sampai } = req.query;

    let data = {};

    switch (tipe) {
      case 'dokumen': {
        let sql = 'SELECT * FROM dokumen WHERE 1=1';
        const params = [];
        if (dari) { sql += ' AND tanggal_terima >= ?'; params.push(dari); }
        if (sampai) { sql += ' AND tanggal_terima <= ?'; params.push(sampai); }
        sql += ' ORDER BY tanggal_terima DESC';
        const [rows] = await db.query(sql, params);

        // Summary
        const [summary] = await db.query(`
          SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Aktif' THEN 1 ELSE 0 END) as aktif,
            SUM(CASE WHEN status = 'Diarsipkan' THEN 1 ELSE 0 END) as diarsipkan,
            COUNT(DISTINCT kategori) as jumlah_kategori
          FROM dokumen
        `);

        data = { rows, summary: summary[0] };
        break;
      }

      case 'peminjaman': {
        let sql = 'SELECT * FROM peminjaman WHERE 1=1';
        const params = [];
        if (dari) { sql += ' AND tanggal_pinjam >= ?'; params.push(dari); }
        if (sampai) { sql += ' AND tanggal_pinjam <= ?'; params.push(sampai); }
        sql += ' ORDER BY tanggal_pinjam DESC';
        const [rows] = await db.query(sql, params);

        const [summary] = await db.query(`
          SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Dipinjam' THEN 1 ELSE 0 END) as dipinjam,
            SUM(CASE WHEN status = 'Terlambat' THEN 1 ELSE 0 END) as terlambat,
            SUM(CASE WHEN status = 'Dikembalikan' THEN 1 ELSE 0 END) as dikembalikan
          FROM peminjaman
        `);

        data = { rows, summary: summary[0] };
        break;
      }

      case 'retensi': {
        const [rows] = await db.query('SELECT * FROM retensi ORDER BY tanggal_expired ASC');

        const [summary] = await db.query(`
          SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Aktif' THEN 1 ELSE 0 END) as aktif,
            SUM(CASE WHEN status = 'Jatuh Tempo' THEN 1 ELSE 0 END) as jatuh_tempo,
            SUM(CASE WHEN status = 'Expired' THEN 1 ELSE 0 END) as expired
          FROM retensi
        `);

        data = { rows, summary: summary[0] };
        break;
      }

      case 'digitalisasi': {
        const [rows] = await db.query('SELECT * FROM alih_media ORDER BY tanggal_upload DESC');

        const [summary] = await db.query(`
          SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as selesai,
            SUM(CASE WHEN status = 'Belum' THEN 1 ELSE 0 END) as belum
          FROM alih_media
        `);

        data = { rows, summary: summary[0] };
        break;
      }

      default:
        return res.status(400).json({ error: 'Tipe laporan tidak valid. Gunakan: dokumen, peminjaman, retensi, digitalisasi.' });
    }

    res.json({ data });
  } catch (error) {
    next(error);
  }
};
