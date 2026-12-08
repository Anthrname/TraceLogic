const jwt = require('jsonwebtoken');

// [LOKASI EDIT: Kunci Rahasia JWT (Set JWT_SECRET di Environment Variables Vercel)]
const JWT_SECRET =
  process.env.JWT_SECRET || 'tracelogic-dev-secret-change-in-production';

/**
 * Middleware untuk memverifikasi token JWT pada header Authorization: Bearer <token>.
 */
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Silakan login terlebih dahulu.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Sesi login tidak valid atau sudah kedaluwarsa. Silakan login ulang.',
    });
  }
}

/**
 * Middleware khusus untuk memastikan user yang login memiliki peran Admin.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Halaman ini khusus untuk Administrator.',
    });
  }
  return next();
}

/**
 * Middleware anti-IDOR: hanya izinkan user mengakses datanya sendiri atau Admin.
 */
function requireSelfOrAdmin(paramName = 'userId') {
  return (req, res, next) => {
    const targetId = Number(req.params[paramName]);
    if (req.user?.role === 'admin' || Number(req.user?.id) === targetId) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: 'Anda tidak memiliki izin untuk mengakses data pengguna lain.',
    });
  };
}

module.exports = {
  JWT_SECRET,
  verifyToken,
  requireAdmin,
  requireSelfOrAdmin,
};
