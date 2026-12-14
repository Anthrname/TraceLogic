const express = require('express');
const { z } = require('zod');
const pool = require('../config/db');
const {
  verifyToken,
  requireSelfOrAdmin,
} = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const userIdParamSchema = z.object({
  userId: z.coerce
    .number({ invalid_type_error: 'Parameter userId tidak valid.' })
    .int('Parameter userId tidak valid.')
    .positive('Parameter userId tidak valid.'),
});

function computeRank(xp) {
  if (xp >= 2000) return { level: 5, title: 'Master TraceLogic', nextXp: null };
  if (xp >= 1000) return { level: 4, title: 'Arsitek Trace', nextXp: 2000 };
  if (xp >= 500) return { level: 3, title: 'Analis Alur', nextXp: 1000 };
  if (xp >= 200) return { level: 2, title: 'Penelusur Kode', nextXp: 500 };
  return { level: 1, title: 'Pemula Logika', nextXp: 200 };
}

function calculateStreak(dateStrings) {
  if (!Array.isArray(dateStrings) || dateStrings.length === 0) return 0;

  const uniqueDays = Array.from(
    new Set(
      dateStrings
        .map((d) => {
          const dt = new Date(d);
          if (Number.isNaN(dt.getTime())) return null;
          return dt.toISOString().slice(0, 10);
        })
        .filter(Boolean)
    )
  ).sort((a, b) => (a > b ? -1 : 1));

  if (uniqueDays.length === 0) return 0;

  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (uniqueDays[0] !== todayStr && uniqueDays[0] !== yesterdayStr) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = new Date(`${uniqueDays[i - 1]}T00:00:00Z`);
    const curr = new Date(`${uniqueDays[i]}T00:00:00Z`);
    const diffDays = Math.round((prev - curr) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

// GET /api/gamification/:userId
// Mengembalikan XP, rank, daily streak, badge pencapaian, dan rekomendasi target latihan terlemah
router.get(
  '/gamification/:userId',
  verifyToken,
  validateRequest({ params: userIdParamSchema }),
  requireSelfOrAdmin('userId'),
  async (req, res) => {
    try {
      const userId = Number(req.params.userId);
      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Parameter userId tidak valid.',
        });
      }

      const [[progressStats]] = await pool.query(
        `SELECT
           COUNT(*) AS completed_count,
           COUNT(DISTINCT m.course_id) AS distinct_courses
         FROM user_progress up
         INNER JOIN questions q ON q.id = up.question_id
         INNER JOIN modules m ON m.id = q.module_id
         WHERE up.user_id = ? AND up.is_completed = 1`,
        [userId]
      );

      const [[attemptStats]] = await pool.query(
        `SELECT
           COUNT(*) AS total_attempts,
           SUM(CASE WHEN status = 'PASSED' THEN 1 ELSE 0 END) AS passed_attempts,
           SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS failed_attempts
         FROM attempt_logs
         WHERE user_id = ?`,
        [userId]
      );

      const [activeDateRows] = await pool.query(
        `SELECT DISTINCT DATE(created_at) AS active_date
         FROM attempt_logs
         WHERE user_id = ?
         ORDER BY active_date DESC
         LIMIT 60`,
        [userId]
      );

      const [weakRows] = await pool.query(
        `SELECT
           q.id AS question_id,
           q.title AS question_title,
           m.level_number,
           c.slug AS course_slug,
           c.language_name,
           c.title AS course_title,
           COUNT(*) AS total_attempts,
           SUM(CASE WHEN al.status = 'PASSED' THEN 1 ELSE 0 END) AS passed_attempts,
           ROUND((SUM(CASE WHEN al.status = 'PASSED' THEN 1 ELSE 0 END) / COUNT(*)) * 100) AS accuracy
         FROM attempt_logs al
         INNER JOIN questions q ON q.id = al.question_id
         INNER JOIN modules m ON m.id = q.module_id
         INNER JOIN courses c ON c.id = m.course_id
         WHERE al.user_id = ?
         GROUP BY q.id, q.title, m.level_number, c.slug, c.language_name, c.title
         HAVING SUM(CASE WHEN al.status = 'FAILED' THEN 1 ELSE 0 END) > 0
         ORDER BY accuracy ASC, total_attempts DESC
         LIMIT 1`,
        [userId]
      );

      const completedCount = Number(progressStats?.completed_count || 0);
      const distinctCourses = Number(progressStats?.distinct_courses || 0);
      const totalAttempts = Number(attemptStats?.total_attempts || 0);
      const passedAttempts = Number(attemptStats?.passed_attempts || 0);
      const failedAttempts = Number(attemptStats?.failed_attempts || 0);

      const xp = completedCount * 100 + passedAttempts * 15 + failedAttempts * 5;
      const rank = computeRank(xp);
      const streak = calculateStreak(activeDateRows.map((r) => r.active_date));
      const accuracy =
        totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

      const badges = [
        {
          id: 'first_pass',
          label: 'Langkah Pertama',
          description: 'Lulus minimal 1 latihan soal',
          unlocked: completedCount >= 1,
        },
        {
          id: 'streak_3',
          label: 'Konsisten 3 Hari',
          description: 'Belajar 3 hari berturut-turut',
          unlocked: streak >= 3,
        },
        {
          id: 'polyglot',
          label: 'Multi-Bahasa',
          description: 'Lulus soal di minimal 2 bahasa',
          unlocked: distinctCourses >= 2,
        },
        {
          id: 'sharp_tracer',
          label: 'Akurasi Tajam',
          description: 'Akurasi ≥ 80% (min. 5 percobaan)',
          unlocked: totalAttempts >= 5 && accuracy >= 80,
        },
        {
          id: 'master_10',
          label: 'Penjelajah 10 Soal',
          description: 'Menyelesaikan 10 soal berbeda',
          unlocked: completedCount >= 10,
        },
      ];

      const weakestTarget = weakRows[0]
        ? {
            questionId: weakRows[0].question_id,
            questionTitle: weakRows[0].question_title,
            levelNumber: Number(weakRows[0].level_number),
            courseSlug: weakRows[0].course_slug,
            languageName: weakRows[0].language_name,
            courseTitle: weakRows[0].course_title,
            totalAttempts: Number(weakRows[0].total_attempts),
            passedAttempts: Number(weakRows[0].passed_attempts),
            accuracy: Number(weakRows[0].accuracy),
          }
        : null;

      return res.json({
        success: true,
        data: {
          xp,
          rank,
          streak,
          completedCount,
          totalAttempts,
          accuracy,
          badges,
          weakestTarget,
        },
      });
    } catch (error) {
      console.error('Error GET /api/gamification/:userId:', error);
      return res.status(500).json({
        success: false,
        message: 'Gagal memuat data gamifikasi.',
      });
    }
  }
);

// GET /api/leaderboard
// Mengambil 10 siswa dengan XP tertinggi
router.get('/leaderboard', verifyToken, async (_req, res) => {
  try {
    const baseSelect = `
      SELECT
        u.id,
        u.name,
        COALESCE(up_stats.completed_count, 0) AS completed_questions,
        COALESCE(al_stats.passed_count, 0) AS passed_attempts,
        COALESCE(al_stats.failed_count, 0) AS failed_attempts,
        (COALESCE(up_stats.completed_count, 0) * 100
         + COALESCE(al_stats.passed_count, 0) * 15
         + COALESCE(al_stats.failed_count, 0) * 5) AS xp
      FROM users u
      LEFT JOIN (
        SELECT user_id, COUNT(*) AS completed_count
        FROM user_progress
        WHERE is_completed = 1
        GROUP BY user_id
      ) up_stats ON up_stats.user_id = u.id
      LEFT JOIN (
        SELECT user_id,
               SUM(CASE WHEN status = 'PASSED' THEN 1 ELSE 0 END) AS passed_count,
               SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS failed_count
        FROM attempt_logs
        GROUP BY user_id
      ) al_stats ON al_stats.user_id = u.id
    `;

    let rows;
    try {
      [rows] = await pool.query(
        `${baseSelect}
         WHERE COALESCE(u.role, 'student') != 'admin'
         ORDER BY xp DESC, completed_questions DESC, u.id ASC
         LIMIT 10`
      );
    } catch (err) {
      if (err.code === 'ER_BAD_FIELD_ERROR') {
        [rows] = await pool.query(
          `${baseSelect}
           ORDER BY xp DESC, completed_questions DESC, u.id ASC
           LIMIT 10`
        );
      } else {
        throw err;
      }
    }

    const leaderboard = rows.map((row, idx) => {
      const xp = Number(row.xp || 0);
      return {
        rankPosition: idx + 1,
        userId: row.id,
        name: row.name,
        completedQuestions: Number(row.completed_questions || 0),
        xp,
        rank: computeRank(xp),
      };
    });

    return res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    console.error('Error GET /api/leaderboard:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat leaderboard.',
    });
  }
});

module.exports = router;
