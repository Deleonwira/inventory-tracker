// ============================================================
// Global Error Handler Middleware
// ============================================================
function errorHandler(err, req, res, _next) {
  console.error('❌ Error:', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // MySQL duplicate entry
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      error: 'Data sudah ada. Pastikan tidak ada duplikasi.',
      detail: err.message,
    });
  }

  // MySQL foreign key constraint
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      error: 'Referensi data tidak ditemukan.',
      detail: err.message,
    });
  }

  // Validation errors
  if (err.status === 400) {
    return res.status(400).json({ error: err.message });
  }

  // Default server error
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Terjadi kesalahan server. Silakan coba lagi.',
  });
}

module.exports = errorHandler;
