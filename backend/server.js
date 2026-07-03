require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { initializeDatabase } = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// ============================================================
// Route Imports
// ============================================================
const authRoutes = require('./routes/auth');
const dokumenRoutes = require('./routes/dokumen');
const klasifikasiRoutes = require('./routes/klasifikasi');
const peminjamanRoutes = require('./routes/peminjaman');
const alihMediaRoutes = require('./routes/alihMedia');
const pemeliharaanRoutes = require('./routes/pemeliharaan');
const retensiRoutes = require('./routes/retensi');
const alihLokasiRoutes = require('./routes/alihLokasi');
const auditTrailRoutes = require('./routes/auditTrail');
const dashboardRoutes = require('./routes/dashboard');
const laporanRoutes = require('./routes/laporan');
const pengaturanRoutes = require('./routes/pengaturan');

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================================
// Middleware
// ============================================================
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ============================================================
// Health Check
// ============================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'SGS Arsip Backend API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ============================================================
// API Routes
// ============================================================
app.use('/api/auth', authRoutes);
app.use('/api/dokumen', dokumenRoutes);
app.use('/api/klasifikasi', klasifikasiRoutes);
app.use('/api/peminjaman', peminjamanRoutes);
app.use('/api/alih-media', alihMediaRoutes);
app.use('/api/pemeliharaan', pemeliharaanRoutes);
app.use('/api/retensi', retensiRoutes);
app.use('/api/alih-lokasi', alihLokasiRoutes);
app.use('/api/audit-trail', auditTrailRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/pengaturan', pengaturanRoutes);

// ============================================================
// 404 Handler
// ============================================================
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} tidak ditemukan.` });
});

// ============================================================
// Error Handler
// ============================================================
app.use(errorHandler);

// ============================================================
// Start Server
// ============================================================
async function start() {
  try {
    console.log('\n🚀 Starting SGS Arsip Backend...\n');

    // Initialize database (create DB + tables)
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`\n✅ Server running on http://localhost:${PORT}`);
      console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🔑 Login: POST http://localhost:${PORT}/api/auth/login`);
      console.log(`\n📦 Available API routes:`);
      console.log(`   /api/auth          - Authentication`);
      console.log(`   /api/dokumen       - Dokumen CRUD`);
      console.log(`   /api/klasifikasi   - Klasifikasi CRUD`);
      console.log(`   /api/peminjaman    - Peminjaman CRUD`);
      console.log(`   /api/alih-media    - Alih Media CRUD`);
      console.log(`   /api/pemeliharaan  - Pemeliharaan CRUD`);
      console.log(`   /api/retensi       - Retensi CRUD`);
      console.log(`   /api/alih-lokasi   - Alih Lokasi CRUD`);
      console.log(`   /api/audit-trail   - Audit Trail (read)`);
      console.log(`   /api/dashboard     - Dashboard Stats & Charts`);
      console.log(`   /api/laporan       - Laporan`);
      console.log(`   /api/pengaturan    - Settings & Master Data`);
      console.log(`\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

start();
