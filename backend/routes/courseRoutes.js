const express = require('express');
const router = express.Router();

// Mencoba memuat koneksi database MySQL jika file config/db.js sudah dibuat
let db = null;
try {
  db = require('../config/db');
} catch (err) {
  console.warn('[courseRoutes] config/db.js belum tersedia, menggunakan data katalog bawaan.');
}

// [LOKASI EDIT: Data Bawaan 5 Bahasa Pemrograman jika tabel courses di MySQL masih kosong]
const DEFAULT_COURSES = [
  {
    id: 1,
    slug: 'c',
    language_name: 'C',
    title: 'Belajar Dasar Pemrograman C',
    file_name: 'main.c',
    description:
      'Pahami fondasi memori, tipe data ketat, format specifier printf, perulangan, array statis, dan fungsi C.',
    total_levels: 4,
    total_questions: 6,
    completed_questions: 0
  },
  {
    id: 2,
    slug: 'cpp',
    language_name: 'C++',
    title: 'Belajar Dasar Pemrograman C++',
    file_name: 'main.cpp',
    description:
      'Pelajari standar I/O modern C++ dengan iostream, cout, perulangan, serta dasar pemrograman berorientasi objek.',
    total_levels: 4,
    total_questions: 4,
    completed_questions: 0
  },
  {
    id: 3,
    slug: 'php',
    language_name: 'PHP',
    title: 'Belajar Dasar Pemrograman PHP',
    file_name: 'index.php',
    description:
      'Pahami sintaks sisi server PHP, variabel bersimbol $, perbandingan ketat ===, dan Associative Array.',
    total_levels: 4,
    total_questions: 4,
    completed_questions: 0
  },
  {
    id: 4,
    slug: 'java',
    language_name: 'Java',
    title: 'Belajar Dasar Pemrograman Java',
    file_name: 'Main.java',
    description:
      'Pelajari struktur class Java, metode main, System.out.println(), tipe data statis, dan method.',
    total_levels: 4,
    total_questions: 4,
    completed_questions: 0
  },
  {
    id: 5,
    slug: 'python',
    language_name: 'Python',
    title: 'Belajar Dasar Pemrograman Python',
    file_name: 'main.py',
    description:
      'Kuasai sintaks bersih Python, aturan indentasi, perulangan range(), manipulasi List, dan fungsi def.',
    total_levels: 4,
    total_questions: 5,
    completed_questions: 0
  }
];

// [LOKASI EDIT: Endpoint GET /api/courses/:userId untuk Halaman Katalog Kelas]
router.get('/courses/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    if (db) {
      let rows;
      try {
        [rows] = await db.query(
          `SELECT 
             c.id,
             c.slug,
             c.tier,
             c.language_name,
             c.title,
             c.description,
             c.file_name,
             COUNT(DISTINCT m.id) AS total_levels,
             COUNT(DISTINCT q.id) AS total_questions,
             COUNT(DISTINCT CASE WHEN up.is_completed = 1 THEN q.id END) AS completed_questions
           FROM courses c
           LEFT JOIN modules m ON m.course_id = c.id
           LEFT JOIN questions q ON q.module_id = m.id
           LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
           GROUP BY c.id
           ORDER BY c.id ASC`,
          [userId]
        );
      } catch (colErr) {
        if (colErr.code === 'ER_BAD_FIELD_ERROR') {
          [rows] = await db.query(
            `SELECT 
               c.id,
               c.slug,
               c.language_name,
               c.title,
               c.description,
               c.file_name,
               COUNT(DISTINCT m.id) AS total_levels,
               COUNT(DISTINCT q.id) AS total_questions,
               COUNT(DISTINCT CASE WHEN up.is_completed = 1 THEN q.id END) AS completed_questions
             FROM courses c
             LEFT JOIN modules m ON m.course_id = c.id
             LEFT JOIN questions q ON q.module_id = m.id
             LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
             GROUP BY c.id
             ORDER BY c.id ASC`,
            [userId]
          );
          rows = rows.map((r) => ({
            ...r,
            tier: String(r.slug || '').includes('intermediate')
              ? 'intermediate'
              : 'basic',
          }));
        } else {
          throw colErr;
        }
      }

      // Jika tabel courses di MySQL sudah diisi data, kirim hasil dari database
      if (rows && rows.length > 0) {
        return res.json(rows);
      }
    }

    // Jika tabel courses di database masih kosong, kirim 5 kelas bawaan agar UI tidak kosong
    return res.json(DEFAULT_COURSES);
  } catch (error) {
    console.error('Error pada GET /api/courses/:userId:', error);
    // Tetap kembalikan data bawaan agar halaman katalog tetap tampil
    return res.json(DEFAULT_COURSES);
  }
});

// [LOKASI EDIT: Endpoint GET /api/courses/:slug/syllabus/:userId untuk Ruang Baca Modul & Soal]
router.get('/courses/:slug/syllabus/:userId', async (req, res) => {
  const { slug, userId } = req.params;

  try {
    if (!db) {
      return res.status(503).json({
        message: 'Database MySQL belum terhubung pada backend/config/db.js'
      });
    }

    const [courseRows] = await db.query('SELECT * FROM courses WHERE slug = ? LIMIT 1', [slug]);
    if (!courseRows || courseRows.length === 0) {
      return res.status(404).json({ message: `Kelas dengan slug '${slug}' tidak ditemukan` });
    }

    const course = courseRows[0];
    const [modules] = await db.query(
      'SELECT * FROM modules WHERE course_id = ? ORDER BY level_number ASC',
      [course.id]
    );

    const syllabus = [];
    let previousLevelCompleted = true;

    for (const mod of modules) {
      const [questions] = await db.query(
        `SELECT 
           q.id, q.module_id, q.question_type, q.title, q.instruction,
           q.code_lines, q.execution_steps, q.question_config,
           COALESCE(up.is_completed, 0) AS is_completed
         FROM questions q
         LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
         WHERE q.module_id = ?
         ORDER BY q.id ASC`,
        [userId, mod.id]
      );

      const isUnlocked = mod.level_number === 1 ? true : previousLevelCompleted;
      const allQuestionsDone =
        questions.length > 0 && questions.every((q) => Boolean(q.is_completed));

      syllabus.push({
        ...mod,
        lesson_content:
          typeof mod.lesson_content === 'string'
            ? JSON.parse(mod.lesson_content)
            : mod.lesson_content,
        is_unlocked: isUnlocked,
        questions
      });

      previousLevelCompleted = allQuestionsDone;
    }

    return res.json({
      success: true,
      course,
      syllabus,
      levels: syllabus
    });
  } catch (error) {
    console.error('Error pada GET /api/courses/:slug/syllabus/:userId:', error);
    return res.status(500).json({
      message: 'Gagal memuat silabus kelas',
      error: error.message
    });
  }
});

module.exports = router;