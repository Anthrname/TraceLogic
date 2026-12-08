const express = require('express');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const router = express.Router();

// Mencoba memuat koneksi database jika file config/db.js sudah tersedia
let db = null;
try {
  db = require('../config/db');
} catch (err) {
  console.warn('[adminRoutes] config/db.js belum ditemukan, menggunakan mode data sementara.');
}

// [LOKASI EDIT: Endpoint Monitoring Siswa & Log untuk Dasbor Admin]
router.get('/admin/overview', verifyToken, requireAdmin, async (req, res) => {
  try {
    // Jika koneksi database MySQL sudah aktif, ambil data asli dari tabel
    if (db) {
      const [students] = await db.query(
        "SELECT id, name, email, created_at FROM users WHERE role = 'siswa' ORDER BY created_at DESC"
      );
      const [logs] = await db.query(
        `SELECT a.id, u.name AS studentName, q.title AS questionTitle, a.status, a.duration_seconds AS durationSec, a.created_at
         FROM attempt_logs a
         LEFT JOIN users u ON a.user_id = u.id
         LEFT JOIN questions q ON a.question_id = q.id
         ORDER BY a.created_at DESC LIMIT 30`
      );

      return res.json({
        totalStudents: students.length,
        totalLogs: logs.length,
        students,
        logs
      });
    }

    // Data cadangan sementara jika database belum dihubungkan
    return res.json({
      totalStudents: 3,
      totalLogs: 3,
      students: [
        { id: 1, name: 'Andi Pratama', email: 'andi.pratama@kampus.ac.id' },
        { id: 2, name: 'Siti Nurhaliza', email: 'siti.nur@kampus.ac.id' },
        { id: 3, name: 'Budi Santoso', email: 'budi.santoso@kampus.ac.id' }
      ],
      logs: []
    });
  } catch (error) {
    console.error('Error pada GET /api/admin/overview:', error);
    return res.status(500).json({
      message: 'Gagal memuat data monitoring admin',
      error: error.message
    });
  }
});

module.exports = router;