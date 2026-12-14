const express = require('express');
const { z } = require('zod');
const pool = require('../config/db');
const { evaluateAnswer } = require('../services/evaluatorService');
const {
  verifyToken,
  requireSelfOrAdmin,
} = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const createAttemptSchema = z.object({
  userId: z.coerce.number().int().positive().optional(),
  questionId: z.coerce
    .number({ invalid_type_error: 'questionId tidak valid.' })
    .int('questionId tidak valid.')
    .positive('questionId tidak valid.'),
  submittedAnswer: z
    .any()
    .refine((val) => val !== undefined && val !== null, {
      message: 'submittedAnswer wajib diisi.',
    }),
  durationSeconds: z.coerce.number().min(0).optional().default(0),
});

const userIdParamSchema = z.object({
  userId: z.coerce
    .number({ invalid_type_error: 'Parameter userId tidak valid.' })
    .int('Parameter userId tidak valid.')
    .positive('Parameter userId tidak valid.'),
});

function parseJsonIfNeeded(value) {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

// 1. POST /api/attempts
// Menerima { userId, questionId, submittedAnswer, durationSeconds },
// mengevaluasi jawaban, menyimpan log, memperbarui user_progress jika lulus,
// dan mengembalikan { isCorrect, feedbackMessage, logId }.
router.post('/attempts', verifyToken, validateRequest({ body: createAttemptSchema }), async (req, res) => {
  try {
    const { questionId, submittedAnswer, durationSeconds } = req.body || {};

    const parsedUserId = Number(req.user?.id || req.body?.userId);
    const parsedQuestionId = Number(questionId);
    const parsedDuration = Math.max(0, Math.floor(Number(durationSeconds) || 0));

    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'userId tidak valid.',
      });
    }

    if (!Number.isInteger(parsedQuestionId) || parsedQuestionId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'questionId tidak valid.',
      });
    }

    if (submittedAnswer === undefined || submittedAnswer === null) {
      return res.status(400).json({
        success: false,
        message: 'submittedAnswer wajib diisi.',
      });
    }

    const [questionRows] = await pool.query(
      'SELECT id, question_type, expected_answer, diagnostic_rules FROM questions WHERE id = ? LIMIT 1',
      [parsedQuestionId]
    );

    if (questionRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Soal tidak ditemukan.',
      });
    }

    const question = questionRows[0];

    const { isCorrect, feedbackMessage } = evaluateAnswer({
      questionType: question.question_type,
      submittedAnswer,
      expectedAnswer: question.expected_answer,
      diagnosticRules: question.diagnostic_rules,
    });

    const status = isCorrect ? 'PASSED' : 'FAILED';
    const serializedAnswer = JSON.stringify(submittedAnswer);

    // [LOKASI EDIT: Penyimpanan Log Percobaan & Pembaruan Progress]
    const [insertResult] = await pool.query(
      `INSERT INTO attempt_logs
        (user_id, question_id, submitted_answer, status, feedback_given, duration_seconds)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [parsedUserId, parsedQuestionId, serializedAnswer, status, feedbackMessage, parsedDuration]
    );

    if (isCorrect) {
      await pool.query(
        `INSERT INTO user_progress (user_id, question_id, is_completed, completed_at)
         VALUES (?, ?, TRUE, CURRENT_TIMESTAMP)
         ON DUPLICATE KEY UPDATE
           is_completed = TRUE,
           completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)`,
        [parsedUserId, parsedQuestionId]
      );
    }

    return res.json({
      success: true,
      isCorrect,
      feedbackMessage,
      logId: insertResult.insertId,
    });
  } catch (error) {
    console.error('Error POST /api/attempts:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses evaluasi jawaban.',
    });
  }
});

// 2. GET /api/logs/:userId
// Mengambil 20 riwayat percobaan terbaru dari attempt_logs beserta judul soal & bahasa pemrograman
router.get(
  '/logs/:userId',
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

    // [LOKASI EDIT: Query Riwayat Percobaan (Limit & Kolom JOIN)]
    const [logs] = await pool.query(
      `SELECT
        al.id,
        al.question_id,
        al.submitted_answer,
        al.status,
        al.feedback_given,
        al.duration_seconds,
        al.created_at,
        q.title AS question_title,
        q.question_type,
        m.level_number,
        c.slug AS course_slug,
        c.language_name,
        c.file_name
      FROM attempt_logs al
      INNER JOIN questions q ON q.id = al.question_id
      INNER JOIN modules m ON m.id = q.module_id
      INNER JOIN courses c ON c.id = m.course_id
      WHERE al.user_id = ?
      ORDER BY al.created_at DESC, al.id DESC
      LIMIT 20`,
      [userId]
    );

    const formatted = logs.map((row) => ({
      ...row,
      submitted_answer: parseJsonIfNeeded(row.submitted_answer),
    }));

    return res.json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error('Error GET /api/logs/:userId:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat percobaan.',
    });
  }
});

module.exports = router;
