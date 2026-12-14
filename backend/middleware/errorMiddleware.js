/**
 * Handler 404 untuk endpoint yang tidak terdaftar.
 */
function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

/**
 * Global error handler Express terpusat.
 */
function errorHandler(err, _req, res, _next) {
  // Tangani JSON malformed dari express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid.',
    });
  }

  // Tangani error CORS
  if (err && err.message === 'Origin tidak diizinkan oleh CORS') {
    return res.status(403).json({
      success: false,
      message: err.message,
    });
  }

  console.error('[GlobalErrorHandler]', err);

  const statusCode = err?.statusCode || err?.status || 500;
  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? 'Terjadi kesalahan internal pada server.'
        : err?.message || 'Permintaan gagal diproses.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
