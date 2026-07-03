const { getPool } = require('../config/database');

// ============================================================
// GET /api/dashboard/stats
// ============================================================
exports.getStats = async (req, res, next) => {
  try {
    const db = getPool();

    // Total dokumen
    const [dokumenRows] = await db.query('SELECT COUNT(*) as total FROM dokumen');
    const totalDokumen = dokumenRows[0].total;

    // Dokumen bulan ini
    const [bulanIniRows] = await db.query(
      'SELECT COUNT(*) as total FROM dokumen WHERE MONTH(tanggal_terima) = MONTH(CURRENT_DATE()) AND YEAR(tanggal_terima) = YEAR(CURRENT_DATE())'
    );
    const dokumenBulanIni = bulanIniRows[0].total;

    // Arsip aktif vs inaktif
    const [aktifRows] = await db.query("SELECT COUNT(*) as total FROM dokumen WHERE status = 'Aktif'");
    const [inaktifRows] = await db.query("SELECT COUNT(*) as total FROM dokumen WHERE status != 'Aktif'");

    // Peminjaman
    const [peminjamanRows] = await db.query('SELECT COUNT(*) as total FROM peminjaman');
    const [peminjamanAktifRows] = await db.query("SELECT COUNT(*) as total FROM peminjaman WHERE status = 'Dipinjam'");
    const [terlambatRows] = await db.query("SELECT COUNT(*) as total FROM peminjaman WHERE status = 'Terlambat'");

    // Digitalisasi
    const [digitalRows] = await db.query("SELECT COUNT(*) as total FROM alih_media WHERE status = 'Selesai'");
    const [belumDigitalRows] = await db.query("SELECT COUNT(*) as total FROM alih_media WHERE status = 'Belum'");

    // Maintenance schedule
    const [maintenanceRows] = await db.query("SELECT COUNT(*) as total FROM pemeliharaan WHERE status = 'Terjadwal'");

    // Arsip jatuh tempo
    const [jatuhTempoRows] = await db.query("SELECT COUNT(*) as total FROM retensi WHERE status IN ('Jatuh Tempo', 'Expired')");

    // Storage (lokasi usage)
    const [lokasiRows] = await db.query('SELECT SUM(terisi) as used, SUM(kapasitas) as capacity FROM lokasi');
    const storageUsed = lokasiRows[0].capacity > 0
      ? Math.round((lokasiRows[0].used / lokasiRows[0].capacity) * 100)
      : 0;

    res.json({
      data: {
        totalDokumen,
        dokumenBulanIni,
        arsipAktif: aktifRows[0].total,
        arsipInaktif: inaktifRows[0].total,
        totalPeminjaman: peminjamanRows[0].total,
        peminjamanAktif: peminjamanAktifRows[0].total,
        terlambat: terlambatRows[0].total,
        totalDigitalisasi: digitalRows[0].total,
        belumDigitalisasi: belumDigitalRows[0].total,
        jadwalMaintenance: maintenanceRows[0].total,
        arsipJatuhTempo: jatuhTempoRows[0].total,
        storageUsed,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/dashboard/charts
// ============================================================
exports.getCharts = async (req, res, next) => {
  try {
    const db = getPool();

    // Arsip per bulan (last 6 months)
    const [arsipPerBulan] = await db.query(`
      SELECT
        DATE_FORMAT(tanggal_terima, '%b') as bulan,
        COUNT(*) as masuk
      FROM dokumen
      WHERE tanggal_terima >= DATE_SUB(CURRENT_DATE(), INTERVAL 6 MONTH)
      GROUP BY MONTH(tanggal_terima), DATE_FORMAT(tanggal_terima, '%b')
      ORDER BY MONTH(tanggal_terima) ASC
    `);

    // Arsip per kategori
    const [arsipPerKategori] = await db.query(`
      SELECT kategori as nama, COUNT(*) as jumlah
      FROM dokumen
      WHERE kategori IS NOT NULL AND kategori != ''
      GROUP BY kategori
      ORDER BY jumlah DESC
    `);

    // Aktivitas terbaru
    const [aktivitas] = await db.query(`
      SELECT id, detail as aksi, user, timestamp as waktu,
        CASE
          WHEN aksi = 'CREATE' THEN 'create'
          WHEN aksi = 'UPDATE' THEN 'update'
          WHEN aksi = 'DELETE' THEN 'delete'
          WHEN aksi = 'UPLOAD' THEN 'upload'
          WHEN aksi = 'BORROW' THEN 'borrow'
          WHEN aksi = 'RETURN' THEN 'return'
          ELSE 'other'
        END as tipe
      FROM audit_trail
      ORDER BY timestamp DESC
      LIMIT 10
    `);

    // Notifikasi
    const [notifikasi] = await db.query('SELECT * FROM notifikasi ORDER BY waktu DESC LIMIT 10');

    res.json({
      data: {
        arsipPerBulan,
        arsipPerKategori,
        aktivitasTerbaru: aktivitas,
        notifikasi,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/dashboard/notifications
// ============================================================
exports.getNotifications = async (req, res, next) => {
  try {
    const db = getPool();
    const [rows] = await db.query('SELECT * FROM notifikasi ORDER BY waktu DESC LIMIT 20');
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/dashboard/notifications/:id/read
// ============================================================
exports.markNotificationRead = async (req, res, next) => {
  try {
    const db = getPool();
    await db.query('UPDATE notifikasi SET dibaca = TRUE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Notifikasi ditandai sudah dibaca.' });
  } catch (error) {
    next(error);
  }
};
