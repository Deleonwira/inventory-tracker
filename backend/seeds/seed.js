require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const { initializeDatabase, getPool } = require('../config/database');

// ============================================================
// Seed Data — Based on frontend mockData.js
// ============================================================
async function seed() {
  console.log('\n🌱 Starting database seed...\n');

  await initializeDatabase();
  const db = getPool();

  // Check if already seeded
  const [existingUsers] = await db.query('SELECT COUNT(*) as count FROM users');
  if (existingUsers[0].count > 0) {
    console.log('⚠️  Database already has data. Clearing all tables first...');
    const tables = ['audit_trail', 'notifikasi', 'alih_lokasi', 'retensi', 'pemeliharaan', 'alih_media', 'peminjaman', 'dokumen', 'klasifikasi', 'pengaturan', 'lokasi', 'kategori', 'divisi', 'users'];
    for (const table of tables) {
      await db.query(`DELETE FROM \`${table}\``);
      await db.query(`ALTER TABLE \`${table}\` AUTO_INCREMENT = 1`);
    }
  }

  // ── 1. Users ──
  console.log('  👤 Seeding users...');
  const users = [
    { username: 'admin', password: 'admin123', name: 'Administrator', role: 'admin', email: 'admin@sgs.co.id' },
    { username: 'arsiparis', password: 'arsip123', name: 'Budi Santoso', role: 'arsiparis', email: 'budi@sgs.co.id' },
    { username: 'viewer', password: 'view123', name: 'Siti Rahma', role: 'viewer', email: 'siti@sgs.co.id' },
  ];
  for (const u of users) {
    const hashed = await bcrypt.hash(u.password, 10);
    await db.query(
      'INSERT INTO users (username, password, name, role, email) VALUES (?, ?, ?, ?, ?)',
      [u.username, hashed, u.name, u.role, u.email]
    );
  }

  // ── 2. Kategori ──
  console.log('  📂 Seeding kategori...');
  const kategoriList = ['Keuangan', 'SK Direksi', 'Kontrak', 'Notulensi', 'Proposal', 'Audit', 'MOU', 'SOP'];
  for (const k of kategoriList) {
    await db.query('INSERT INTO kategori (nama) VALUES (?)', [k]);
  }

  // ── 3. Divisi ──
  console.log('  🏢 Seeding divisi...');
  const divisiList = ['Keuangan', 'IT', 'HRD', 'Procurement', 'Sekretariat', 'Audit', 'Kearsipan', 'Direksi'];
  for (const d of divisiList) {
    await db.query('INSERT INTO divisi (nama) VALUES (?)', [d]);
  }

  // ── 4. Lokasi ──
  console.log('  📍 Seeding lokasi...');
  const lokasiList = [
    { kode: 'RAK-A', nama: 'Rak A', ruangan: 'Ruang Arsip Utama', kapasitas: 500, terisi: 320 },
    { kode: 'RAK-B', nama: 'Rak B', ruangan: 'Ruang Arsip Utama', kapasitas: 500, terisi: 180 },
    { kode: 'RAK-C', nama: 'Rak C', ruangan: 'Ruang Arsip Cadangan', kapasitas: 300, terisi: 210 },
    { kode: 'RAK-D', nama: 'Rak D', ruangan: 'Ruang Arsip Cadangan', kapasitas: 300, terisi: 95 },
  ];
  for (const l of lokasiList) {
    await db.query(
      'INSERT INTO lokasi (kode, nama, ruangan, kapasitas, terisi) VALUES (?, ?, ?, ?, ?)',
      [l.kode, l.nama, l.ruangan, l.kapasitas, l.terisi]
    );
  }

  // ── 5. Klasifikasi ──
  console.log('  🏷️  Seeding klasifikasi...');
  const klasifikasiList = [
    { kode: 'KU', nama: 'Keuangan', deskripsi: 'Dokumen terkait keuangan dan anggaran', jumlah_arsip: 45, retensi: '10 Tahun' },
    { kode: 'SK', nama: 'Surat Keputusan', deskripsi: 'SK Direksi dan pejabat', jumlah_arsip: 120, retensi: 'Permanen' },
    { kode: 'KT', nama: 'Kontrak', deskripsi: 'Kontrak dan perjanjian kerja', jumlah_arsip: 38, retensi: '5 Tahun' },
    { kode: 'NT', nama: 'Notulensi', deskripsi: 'Notulensi rapat dan pertemuan', jumlah_arsip: 200, retensi: '3 Tahun' },
    { kode: 'PR', nama: 'Proposal', deskripsi: 'Proposal proyek dan kegiatan', jumlah_arsip: 25, retensi: '5 Tahun' },
    { kode: 'AU', nama: 'Audit', deskripsi: 'Laporan audit dan temuan', jumlah_arsip: 15, retensi: '10 Tahun' },
    { kode: 'MO', nama: 'MOU / Kerjasama', deskripsi: 'Memorandum of Understanding', jumlah_arsip: 12, retensi: '5 Tahun' },
    { kode: 'SO', nama: 'SOP', deskripsi: 'Standard Operating Procedure', jumlah_arsip: 30, retensi: 'Permanen' },
  ];
  for (const k of klasifikasiList) {
    await db.query(
      'INSERT INTO klasifikasi (kode, nama, deskripsi, jumlah_arsip, retensi) VALUES (?, ?, ?, ?, ?)',
      [k.kode, k.nama, k.deskripsi, k.jumlah_arsip, k.retensi]
    );
  }

  // ── 6. Dokumen ──
  console.log('  📄 Seeding dokumen...');
  const dokumenList = [
    { no_dokumen: 'DOC-2026-0001', judul: 'Laporan Keuangan Q1 2026', pengirim: 'Divisi Keuangan', tanggal_terima: '2026-01-15', kategori: 'Keuangan', klasifikasi: 'KU-001', tingkat_kerahasiaan: 'Rahasia', status: 'Diarsipkan', lokasi: 'Rak A-01', ordner: 'ORD-001', keterangan: 'Laporan keuangan kuartal pertama', petugas: 'Budi Santoso' },
    { no_dokumen: 'DOC-2026-0002', judul: 'Surat Keputusan Direksi No. 15/2026', pengirim: 'Direksi', tanggal_terima: '2026-01-20', kategori: 'SK Direksi', klasifikasi: 'SK-002', tingkat_kerahasiaan: 'Sangat Rahasia', status: 'Diarsipkan', lokasi: 'Rak B-03', ordner: 'ORD-005', keterangan: 'SK pengangkatan pejabat', petugas: 'Budi Santoso' },
    { no_dokumen: 'DOC-2026-0003', judul: 'Kontrak Vendor PT Maju Jaya', pengirim: 'Divisi Procurement', tanggal_terima: '2026-02-01', kategori: 'Kontrak', klasifikasi: 'KT-003', tingkat_kerahasiaan: 'Terbatas', status: 'Aktif', lokasi: 'Rak C-02', ordner: 'ORD-010', keterangan: 'Kontrak pengadaan alat tulis kantor', petugas: 'Siti Rahma' },
    { no_dokumen: 'DOC-2026-0004', judul: 'Notulensi Rapat Manajemen Februari', pengirim: 'Sekretariat', tanggal_terima: '2026-02-10', kategori: 'Notulensi', klasifikasi: 'NT-001', tingkat_kerahasiaan: 'Biasa', status: 'Diarsipkan', lokasi: 'Rak A-05', ordner: 'ORD-002', keterangan: 'Rapat bulanan manajemen', petugas: 'Budi Santoso' },
    { no_dokumen: 'DOC-2026-0005', judul: 'Proposal Proyek Digitalisasi', pengirim: 'Divisi IT', tanggal_terima: '2026-02-15', kategori: 'Proposal', klasifikasi: 'PR-001', tingkat_kerahasiaan: 'Terbatas', status: 'Aktif', lokasi: 'Rak D-01', ordner: 'ORD-015', keterangan: 'Proposal transformasi digital', petugas: 'Siti Rahma' },
    { no_dokumen: 'DOC-2026-0006', judul: 'Laporan Audit Internal 2025', pengirim: 'Divisi Audit', tanggal_terima: '2026-03-01', kategori: 'Audit', klasifikasi: 'AU-001', tingkat_kerahasiaan: 'Sangat Rahasia', status: 'Diarsipkan', lokasi: 'Rak B-01', ordner: 'ORD-008', keterangan: 'Hasil audit internal tahun 2025', petugas: 'Budi Santoso' },
    { no_dokumen: 'DOC-2026-0007', judul: 'MOU Kerjasama dengan Universitas XYZ', pengirim: 'Divisi HRD', tanggal_terima: '2026-03-10', kategori: 'MOU', klasifikasi: 'MO-001', tingkat_kerahasiaan: 'Biasa', status: 'Aktif', lokasi: 'Rak C-04', ordner: 'ORD-012', keterangan: 'Kerjasama program magang', petugas: 'Siti Rahma' },
    { no_dokumen: 'DOC-2026-0008', judul: 'SOP Pengelolaan Arsip v2.0', pengirim: 'Divisi Kearsipan', tanggal_terima: '2026-03-15', kategori: 'SOP', klasifikasi: 'SO-001', tingkat_kerahasiaan: 'Biasa', status: 'Diarsipkan', lokasi: 'Rak A-02', ordner: 'ORD-003', keterangan: 'Revisi SOP pengelolaan arsip', petugas: 'Budi Santoso' },
  ];
  for (const d of dokumenList) {
    await db.query(
      `INSERT INTO dokumen (no_dokumen, judul, pengirim, tanggal_terima, kategori, klasifikasi, tingkat_kerahasiaan, status, lokasi, ordner, keterangan, petugas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.no_dokumen, d.judul, d.pengirim, d.tanggal_terima, d.kategori, d.klasifikasi, d.tingkat_kerahasiaan, d.status, d.lokasi, d.ordner, d.keterangan, d.petugas]
    );
  }

  // ── 7. Peminjaman ──
  console.log('  📋 Seeding peminjaman...');
  const peminjamanList = [
    { no_peminjaman: 'PJM-2026-0001', no_dokumen: 'DOC-2026-0003', judul_dokumen: 'Kontrak Vendor PT Maju Jaya', peminjam: 'Ahmad Fadli', divisi: 'Procurement', tanggal_pinjam: '2026-04-01', tanggal_kembali: '2026-04-15', status: 'Dipinjam', tujuan: 'Review kontrak perpanjangan' },
    { no_peminjaman: 'PJM-2026-0002', no_dokumen: 'DOC-2026-0005', judul_dokumen: 'Proposal Proyek Digitalisasi', peminjam: 'Dewi Lestari', divisi: 'IT', tanggal_pinjam: '2026-03-20', tanggal_kembali: '2026-04-03', status: 'Terlambat', tujuan: 'Referensi implementasi' },
    { no_peminjaman: 'PJM-2026-0003', no_dokumen: 'DOC-2026-0007', judul_dokumen: 'MOU Kerjasama dengan Universitas XYZ', peminjam: 'Rina Wati', divisi: 'HRD', tanggal_pinjam: '2026-04-05', tanggal_kembali: '2026-04-19', status: 'Dipinjam', tujuan: 'Evaluasi program magang' },
    { no_peminjaman: 'PJM-2026-0004', no_dokumen: 'DOC-2026-0001', judul_dokumen: 'Laporan Keuangan Q1 2026', peminjam: 'Hendra Kurnia', divisi: 'Keuangan', tanggal_pinjam: '2026-03-01', tanggal_kembali: '2026-03-15', status: 'Dikembalikan', tujuan: 'Audit internal' },
  ];
  for (const p of peminjamanList) {
    await db.query(
      `INSERT INTO peminjaman (no_peminjaman, no_dokumen, judul_dokumen, peminjam, divisi, tanggal_pinjam, tanggal_kembali, status, tujuan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.no_peminjaman, p.no_dokumen, p.judul_dokumen, p.peminjam, p.divisi, p.tanggal_pinjam, p.tanggal_kembali, p.status, p.tujuan]
    );
  }

  // ── 8. Alih Media ──
  console.log('  💾 Seeding alih media...');
  const alihMediaList = [
    { no_dokumen: 'DOC-2026-0001', judul_dokumen: 'Laporan Keuangan Q1 2026', nama_file: 'laporan_keuangan_q1_2026.pdf', ukuran_file: '2.4 MB', tipe_file: 'PDF', tanggal_upload: '2026-01-16', status: 'Selesai', petugas: 'Budi Santoso' },
    { no_dokumen: 'DOC-2026-0002', judul_dokumen: 'Surat Keputusan Direksi No. 15/2026', nama_file: 'sk_direksi_15_2026.pdf', ukuran_file: '1.1 MB', tipe_file: 'PDF', tanggal_upload: '2026-01-21', status: 'Selesai', petugas: 'Budi Santoso' },
    { no_dokumen: 'DOC-2026-0004', judul_dokumen: 'Notulensi Rapat Manajemen Februari', nama_file: 'notulensi_feb_2026.pdf', ukuran_file: '850 KB', tipe_file: 'PDF', tanggal_upload: '2026-02-11', status: 'Selesai', petugas: 'Siti Rahma' },
    { no_dokumen: 'DOC-2026-0006', judul_dokumen: 'Laporan Audit Internal 2025', nama_file: null, ukuran_file: null, tipe_file: null, tanggal_upload: null, status: 'Belum', petugas: null },
  ];
  for (const a of alihMediaList) {
    await db.query(
      `INSERT INTO alih_media (no_dokumen, judul_dokumen, nama_file, ukuran_file, tipe_file, tanggal_upload, status, petugas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [a.no_dokumen, a.judul_dokumen, a.nama_file, a.ukuran_file, a.tipe_file, a.tanggal_upload, a.status, a.petugas]
    );
  }

  // ── 9. Pemeliharaan ──
  console.log('  🔧 Seeding pemeliharaan...');
  const pemeliharaanList = [
    { kode: 'MTN-2026-001', lokasi: 'Rak A-01', jenis_pemeliharaan: 'Fumigasi', tanggal_jadwal: '2026-04-15', tanggal_selesai: '2026-04-15', status: 'Selesai', petugas: 'Tim Maintenance', catatan: 'Fumigasi rutin triwulan' },
    { kode: 'MTN-2026-002', lokasi: 'Ruang Arsip Utama', jenis_pemeliharaan: 'Pengecekan Suhu & Kelembaban', tanggal_jadwal: '2026-05-01', tanggal_selesai: null, status: 'Terjadwal', petugas: 'Budi Santoso', catatan: 'Pengecekan berkala bulanan' },
    { kode: 'MTN-2026-003', lokasi: 'Rak B-01 s/d B-05', jenis_pemeliharaan: 'Pembersihan Ordner', tanggal_jadwal: '2026-05-10', tanggal_selesai: null, status: 'Terjadwal', petugas: 'Tim Maintenance', catatan: 'Pembersihan dan pengecekan kondisi ordner' },
  ];
  for (const m of pemeliharaanList) {
    await db.query(
      `INSERT INTO pemeliharaan (kode, lokasi, jenis_pemeliharaan, tanggal_jadwal, tanggal_selesai, status, petugas, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [m.kode, m.lokasi, m.jenis_pemeliharaan, m.tanggal_jadwal, m.tanggal_selesai, m.status, m.petugas, m.catatan]
    );
  }

  // ── 10. Retensi ──
  console.log('  ⏳ Seeding retensi...');
  const retensiList = [
    { no_dokumen: 'DOC-2024-0150', judul_dokumen: 'Notulensi Rapat Januari 2024', klasifikasi: 'Notulensi', masa_retensi: '3 Tahun', tanggal_masuk: '2024-01-20', tanggal_expired: '2027-01-20', status: 'Aktif', sisa_hari: 240 },
    { no_dokumen: 'DOC-2023-0080', judul_dokumen: 'Kontrak Vendor PT ABC', klasifikasi: 'Kontrak', masa_retensi: '5 Tahun', tanggal_masuk: '2023-06-15', tanggal_expired: '2028-06-15', status: 'Aktif', sisa_hari: 750 },
    { no_dokumen: 'DOC-2021-0030', judul_dokumen: 'Proposal Renovasi Gudang', klasifikasi: 'Proposal', masa_retensi: '5 Tahun', tanggal_masuk: '2021-03-10', tanggal_expired: '2026-03-10', status: 'Jatuh Tempo', sisa_hari: 0 },
    { no_dokumen: 'DOC-2020-0022', judul_dokumen: 'Notulensi Rapat Desember 2020', klasifikasi: 'Notulensi', masa_retensi: '3 Tahun', tanggal_masuk: '2020-12-15', tanggal_expired: '2023-12-15', status: 'Expired', sisa_hari: -880 },
  ];
  for (const r of retensiList) {
    await db.query(
      `INSERT INTO retensi (no_dokumen, judul_dokumen, klasifikasi, masa_retensi, tanggal_masuk, tanggal_expired, status, sisa_hari)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [r.no_dokumen, r.judul_dokumen, r.klasifikasi, r.masa_retensi, r.tanggal_masuk, r.tanggal_expired, r.status, r.sisa_hari]
    );
  }

  // ── 11. Audit Trail ──
  console.log('  📝 Seeding audit trail...');
  const auditList = [
    { user: 'Budi Santoso', aksi: 'CREATE', modul: 'Penerimaan Dokumen', detail: 'Membuat dokumen baru DOC-2026-0008', timestamp: '2026-05-25 09:15:00', ip: '192.168.1.10', severity: 'info' },
    { user: 'Siti Rahma', aksi: 'UPDATE', modul: 'Klasifikasi Arsip', detail: 'Mengubah klasifikasi DOC-2026-0003', timestamp: '2026-05-25 10:30:00', ip: '192.168.1.15', severity: 'info' },
    { user: 'Admin', aksi: 'DELETE', modul: 'Retensi & Disposal', detail: 'Menghapus arsip expired DOC-2020-0022', timestamp: '2026-05-25 11:00:00', ip: '192.168.1.1', severity: 'warning' },
    { user: 'Admin', aksi: 'LOGIN', modul: 'Autentikasi', detail: 'Login berhasil', timestamp: '2026-05-25 08:00:00', ip: '192.168.1.1', severity: 'info' },
    { user: 'Unknown', aksi: 'LOGIN_FAILED', modul: 'Autentikasi', detail: 'Percobaan login gagal (username: test)', timestamp: '2026-05-25 07:45:00', ip: '192.168.1.50', severity: 'danger' },
    { user: 'Budi Santoso', aksi: 'UPLOAD', modul: 'Alih Media Digital', detail: 'Upload file sk_direksi_15_2026.pdf', timestamp: '2026-05-24 14:20:00', ip: '192.168.1.10', severity: 'info' },
    { user: 'Siti Rahma', aksi: 'BORROW', modul: 'Peminjaman Arsip', detail: 'Peminjaman PJM-2026-0003 oleh Rina Wati', timestamp: '2026-05-24 09:10:00', ip: '192.168.1.15', severity: 'info' },
    { user: 'Admin', aksi: 'CONFIG', modul: 'Pengaturan', detail: 'Mengubah konfigurasi SMTP', timestamp: '2026-05-23 16:00:00', ip: '192.168.1.1', severity: 'warning' },
  ];
  for (const a of auditList) {
    await db.query(
      `INSERT INTO audit_trail (user, aksi, modul, detail, timestamp, ip, severity) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [a.user, a.aksi, a.modul, a.detail, a.timestamp, a.ip, a.severity]
    );
  }

  // ── 12. Alih Lokasi ──
  console.log('  🔄 Seeding alih lokasi...');
  const alihLokasiList = [
    { no_alih_lokasi: 'ALK-2026-001', no_dokumen: 'DOC-2026-0004', judul_dokumen: 'Notulensi Rapat Manajemen Februari', lokasi_asal: 'Rak A-03', lokasi_tujuan: 'Rak A-05', tanggal: '2026-03-01', alasan: 'Reorganisasi rak arsip', petugas: 'Budi Santoso', status: 'Selesai' },
    { no_alih_lokasi: 'ALK-2026-002', no_dokumen: 'DOC-2026-0001', judul_dokumen: 'Laporan Keuangan Q1 2026', lokasi_asal: 'Rak A-01', lokasi_tujuan: 'Rak A-01', tanggal: '2026-01-15', alasan: 'Penempatan awal', petugas: 'Budi Santoso', status: 'Selesai' },
  ];
  for (const a of alihLokasiList) {
    await db.query(
      `INSERT INTO alih_lokasi (no_alih_lokasi, no_dokumen, judul_dokumen, lokasi_asal, lokasi_tujuan, tanggal, alasan, petugas, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [a.no_alih_lokasi, a.no_dokumen, a.judul_dokumen, a.lokasi_asal, a.lokasi_tujuan, a.tanggal, a.alasan, a.petugas, a.status]
    );
  }

  // ── 13. Notifikasi ──
  console.log('  🔔 Seeding notifikasi...');
  const notifikasiList = [
    { judul: 'Arsip Jatuh Tempo', pesan: 'Proposal Renovasi Gudang telah melewati masa retensi', tipe: 'warning', waktu: '2026-05-25 08:00:00', dibaca: false },
    { judul: 'Keterlambatan Pengembalian', pesan: 'Peminjaman PJM-2026-0002 oleh Dewi Lestari sudah terlambat', tipe: 'danger', waktu: '2026-05-25 07:00:00', dibaca: false },
    { judul: 'Jadwal Maintenance', pesan: 'Pengecekan Suhu & Kelembaban dijadwalkan 1 Mei 2026', tipe: 'info', waktu: '2026-05-24 09:00:00', dibaca: true },
    { judul: 'Dokumen Baru', pesan: 'SOP Pengelolaan Arsip v2.0 berhasil diarsipkan', tipe: 'success', waktu: '2026-05-23 14:00:00', dibaca: true },
  ];
  for (const n of notifikasiList) {
    await db.query(
      `INSERT INTO notifikasi (judul, pesan, tipe, waktu, dibaca) VALUES (?, ?, ?, ?, ?)`,
      [n.judul, n.pesan, n.tipe, n.waktu, n.dibaca]
    );
  }

  // ── 14. Pengaturan (SMTP & Retensi defaults) ──
  console.log('  ⚙️  Seeding pengaturan...');
  const pengaturanList = [
    { key: 'smtp_host', value: 'smtp.gmail.com', kategori: 'smtp' },
    { key: 'smtp_port', value: '587', kategori: 'smtp' },
    { key: 'smtp_username', value: 'noreply@sgs.co.id', kategori: 'smtp' },
    { key: 'smtp_password', value: '********', kategori: 'smtp' },
    { key: 'smtp_encryption', value: 'TLS', kategori: 'smtp' },
    { key: 'smtp_from_email', value: 'noreply@sgs.co.id', kategori: 'smtp' },
    { key: 'retensi_keuangan', value: '10', kategori: 'retensi' },
    { key: 'retensi_sk', value: 'Permanen', kategori: 'retensi' },
    { key: 'retensi_kontrak', value: '5', kategori: 'retensi' },
    { key: 'retensi_notulensi', value: '3', kategori: 'retensi' },
    { key: 'retensi_proposal', value: '5', kategori: 'retensi' },
    { key: 'retensi_audit', value: '10', kategori: 'retensi' },
    { key: 'retensi_sop', value: 'Permanen', kategori: 'retensi' },
  ];
  for (const p of pengaturanList) {
    await db.query(
      'INSERT INTO pengaturan (`key`, value, kategori) VALUES (?, ?, ?)',
      [p.key, p.value, p.kategori]
    );
  }

  console.log('\n✅ Seed completed successfully!');
  console.log('\n📋 Default login credentials:');
  console.log('   admin    / admin123  (Administrator)');
  console.log('   arsiparis / arsip123  (Arsiparis)');
  console.log('   viewer   / view123   (Viewer)\n');

  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
