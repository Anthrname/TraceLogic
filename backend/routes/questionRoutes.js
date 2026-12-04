const express = require('express');
const pool = require('../config/db');

const router = express.Router();

/**
 * Mengubah nilai kolom JSON menjadi objek/array JS jika driver mengembalikannya sebagai string.
 */
function parseJsonField(value) {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

// GET /api/questions/:id
// Mengambil detail 1 soal TANPA menyertakan kolom expected_answer
router.get('/:id', async (req, res) => {
  try {
    const questionId = Number(req.params.id);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Parameter id soal tidak valid.',
      });
    }

    // [LOKASI EDIT: Filter Kolom Soal]
    // PENTING: Kolom `expected_answer` sengaja TIDAK dipilih agar kunci jawaban
    // tidak pernah terkirim ke browser (aman dari Inspect Element / Network tab).
    const [rows] = await pool.query(
      `SELECT
        q.id,
        q.module_id,
        q.question_type,
        q.title,
        q.instruction,
        q.code_lines,
        q.execution_steps,
        q.question_config,
        q.diagnostic_rules,
        m.level_number,
        m.title AS module_title,
        c.slug AS course_slug,
        c.file_name
      FROM questions q
      INNER JOIN modules m ON m.id = q.module_id
      INNER JOIN courses c ON c.id = m.course_id
      WHERE q.id = ?
      LIMIT 1`,
      [questionId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Soal tidak ditemukan.',
      });
    }

    const q = rows[0];

    return res.json({
      success: true,
      data: {
        id: q.id,
        module_id: q.module_id,
        level_number: q.level_number,
        module_title: q.module_title,
        course_slug: q.course_slug,
        file_name: q.file_name,
        question_type: q.question_type,
        title: q.title,
        instruction: q.instruction,
        code_lines: parseJsonField(q.code_lines),
        execution_steps: parseJsonField(q.execution_steps),
        question_config: parseJsonField(q.question_config),
        diagnostic_rules: parseJsonField(q.diagnostic_rules),
      },
    });
  } catch (error) {
    console.error('Error GET /api/questions/:id:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail soal.',
    });
  }
});

module.exports = router;
