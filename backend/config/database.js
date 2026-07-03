const mysql = require('mysql2/promise');
require('dotenv').config();

// ============================================================
// MySQL Connection Pool
// ============================================================
let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'sgs_arsip',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4',
    });
  }
  return pool;
}

// ============================================================
// Auto-create database if not exists
// ============================================================
async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  const dbName = process.env.DB_NAME || 'sgs_arsip';
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.end();
  console.log(`✅ Database "${dbName}" ready`);
}

// ============================================================
// Auto-migration: create all tables
// ============================================================
async function migrate() {
  const db = getPool();

  const tables = [
    // 1. Users
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(100) NOT NULL,
      role ENUM('admin', 'arsiparis', 'viewer') NOT NULL DEFAULT 'viewer',
      email VARCHAR(100),
      avatar VARCHAR(255),
      status ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 2. Kategori (master data)
    `CREATE TABLE IF NOT EXISTS kategori (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nama VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // 3. Divisi (master data)
    `CREATE TABLE IF NOT EXISTS divisi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nama VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // 4. Lokasi
    `CREATE TABLE IF NOT EXISTS lokasi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      kode VARCHAR(20) NOT NULL UNIQUE,
      nama VARCHAR(100) NOT NULL,
      ruangan VARCHAR(100),
      kapasitas INT DEFAULT 0,
      terisi INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 5. Klasifikasi
    `CREATE TABLE IF NOT EXISTS klasifikasi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      kode VARCHAR(20) NOT NULL UNIQUE,
      nama VARCHAR(100) NOT NULL,
      deskripsi TEXT,
      jumlah_arsip INT DEFAULT 0,
      retensi VARCHAR(50),
      induk_kode VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 6. Dokumen
    `CREATE TABLE IF NOT EXISTS dokumen (
      id INT AUTO_INCREMENT PRIMARY KEY,
      no_dokumen VARCHAR(30) NOT NULL UNIQUE,
      judul VARCHAR(255) NOT NULL,
      pengirim VARCHAR(100),
      tanggal_terima DATE,
      kategori VARCHAR(100),
      klasifikasi VARCHAR(20),
      tingkat_kerahasiaan ENUM('Biasa', 'Terbatas', 'Rahasia', 'Sangat Rahasia') DEFAULT 'Biasa',
      status ENUM('Aktif', 'Diarsipkan', 'Dipinjam', 'Disposed') DEFAULT 'Aktif',
      lokasi VARCHAR(50),
      ordner VARCHAR(50),
      keterangan TEXT,
      petugas VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 7. Peminjaman
    `CREATE TABLE IF NOT EXISTS peminjaman (
      id INT AUTO_INCREMENT PRIMARY KEY,
      no_peminjaman VARCHAR(30) NOT NULL UNIQUE,
      no_dokumen VARCHAR(30),
      judul_dokumen VARCHAR(255),
      peminjam VARCHAR(100) NOT NULL,
      divisi VARCHAR(100),
      tanggal_pinjam DATE,
      tanggal_kembali DATE,
      tanggal_dikembalikan DATE,
      status ENUM('Dipinjam', 'Terlambat', 'Dikembalikan') DEFAULT 'Dipinjam',
      tujuan TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 8. Alih Media Digital
    `CREATE TABLE IF NOT EXISTS alih_media (
      id INT AUTO_INCREMENT PRIMARY KEY,
      no_dokumen VARCHAR(30),
      judul_dokumen VARCHAR(255),
      nama_file VARCHAR(255),
      ukuran_file VARCHAR(50),
      tipe_file VARCHAR(20),
      tanggal_upload DATE,
      status ENUM('Selesai', 'Proses', 'Belum') DEFAULT 'Belum',
      petugas VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 9. Pemeliharaan
    `CREATE TABLE IF NOT EXISTS pemeliharaan (
      id INT AUTO_INCREMENT PRIMARY KEY,
      kode VARCHAR(30) NOT NULL UNIQUE,
      lokasi VARCHAR(100),
      jenis_pemeliharaan VARCHAR(100),
      tanggal_jadwal DATE,
      tanggal_selesai DATE,
      status ENUM('Selesai', 'Terjadwal', 'Dalam Proses', 'Dibatalkan') DEFAULT 'Terjadwal',
      petugas VARCHAR(100),
      catatan TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 10. Retensi
    `CREATE TABLE IF NOT EXISTS retensi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      no_dokumen VARCHAR(30),
      judul_dokumen VARCHAR(255),
      klasifikasi VARCHAR(100),
      masa_retensi VARCHAR(50),
      tanggal_masuk DATE,
      tanggal_expired DATE,
      status ENUM('Aktif', 'Jatuh Tempo', 'Expired', 'Disposed') DEFAULT 'Aktif',
      sisa_hari INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 11. Audit Trail
    `CREATE TABLE IF NOT EXISTS audit_trail (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user VARCHAR(100),
      aksi VARCHAR(50) NOT NULL,
      modul VARCHAR(100),
      detail TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip VARCHAR(45),
      severity ENUM('info', 'warning', 'danger') DEFAULT 'info',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // 12. Alih Lokasi
    `CREATE TABLE IF NOT EXISTS alih_lokasi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      no_alih_lokasi VARCHAR(30) NOT NULL UNIQUE,
      no_dokumen VARCHAR(30),
      judul_dokumen VARCHAR(255),
      lokasi_asal VARCHAR(100),
      lokasi_tujuan VARCHAR(100),
      tanggal DATE,
      alasan TEXT,
      petugas VARCHAR(100),
      status ENUM('Selesai', 'Proses', 'Dibatalkan') DEFAULT 'Selesai',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // 13. Notifikasi
    `CREATE TABLE IF NOT EXISTS notifikasi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      judul VARCHAR(255) NOT NULL,
      pesan TEXT,
      tipe ENUM('info', 'success', 'warning', 'danger') DEFAULT 'info',
      waktu DATETIME DEFAULT CURRENT_TIMESTAMP,
      dibaca BOOLEAN DEFAULT FALSE,
      user_id INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // 14. Pengaturan
    `CREATE TABLE IF NOT EXISTS pengaturan (
      id INT AUTO_INCREMENT PRIMARY KEY,
      \`key\` VARCHAR(100) NOT NULL UNIQUE,
      value TEXT,
      kategori VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  ];

  for (const sql of tables) {
    await db.query(sql);
  }

  console.log('✅ All tables migrated successfully');
}

// ============================================================
// Initialize: create DB → create tables
// ============================================================
async function initializeDatabase() {
  await ensureDatabase();
  await migrate();
  return getPool();
}

module.exports = { getPool, initializeDatabase };
