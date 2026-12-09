const express = require('express');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const router = express.Router();

let db = null;
try {
  db = require('../config/db');
} catch (err) {
  console.warn('[adminRoutes] config/db.js belum ditemukan.');
}

// [LOKASI EDIT: Endpoint Monitoring Siswa & Log Live dari MySQL untuk Dasbor Admin]
router.get('/admin/overview', verifyToken, requireAdmin, async (_req, res) => {
  try {
    if (!db) {
      return res.status(503).json({
        success: false,
        message: 'Database MySQL belum terhubung.',
      });
    }

    const [[counts]] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM courses) AS totalCourses,
        (SELECT COUNT(*) FROM modules) AS totalModules,
        (SELECT COUNT(*) FROM questions) AS totalQuestions`
    );

    const totalQuestions = Number(counts?.totalQuestions || 0);

    const [studentRows] = await db.query(
      `SELECT
        u.id,
        u.name,
        u.email,
        u.created_at,
        COUNT(DISTINCT CASE WHEN up.is_completed = 1 THEN up.question_id END) AS completedCount,
        (
          SELECT c.language_name
          FROM attempt_logs al2
          INNER JOIN questions q2 ON q2.id = al2.question_id
          INNER JOIN modules m2 ON m2.id = q2.module_id
          INNER JOIN courses c ON c.id = m2.course_id
          WHERE al2.user_id = u.id
          ORDER BY al2.created_at DESC, al2.id DESC
          LIMIT 1
        ) AS lastCourse
      FROM users u
      LEFT JOIN user_progress up ON up.user_id = u.id
      WHERE LOWER(u.email) <> 'admin@tracelogic.ac.id'
      GROUP BY u.id
      ORDER BY u.created_at DESC`
    );

    const students = studentRows.map((s) => {
      const completed = Number(s.completedCount || 0);
      const progress =
        totalQuestions > 0 ? Math.round((completed / totalQuestions) * 100) : 0;
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        course: s.lastCourse || '-',
        progress,
        completedCount: completed,
        created_at: s.created_at,
      };
    });

    const [logs] = await db.query(
      `SELECT
        a.id,
        a.user_id,
        u.name AS studentName,
        q.title AS questionTitle,
        m.level_number AS levelNumber,
        c.language_name AS languageName,
        a.status,
        a.feedback_given AS feedbackGiven,
        a.duration_seconds AS durationSec,
        a.created_at
       FROM attempt_logs a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN questions q ON a.question_id = q.id
       LEFT JOIN modules m ON q.module_id = m.id
       LEFT JOIN courses c ON m.course_id = c.id
       ORDER BY a.created_at DESC, a.id DESC
       LIMIT 30`
    );

    return res.json({
      success: true,
      totalStudents: students.length,
      totalCourses: Number(counts?.totalCourses || 5),
      totalModules: Number(counts?.totalModules || 20),
      totalQuestions,
      totalLogs: logs.length,
      students,
      logs,
    });
  } catch (error) {
    console.error('Error pada GET /api/admin/overview:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data monitoring admin.',
      error: error.message,
    });
  }
});

module.exports = router;
