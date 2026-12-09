-- ============================================================================
-- TRACELOGIC RELATIONAL DATABASE SCHEMA (MySQL 8.0+)
-- Platform Pembelajaran Pemrograman Dasar (C, C++, PHP, Java, Python)
-- ============================================================================

-- [LOKASI EDIT: Nama Database & Character Set]
CREATE DATABASE IF NOT EXISTS `tracelogic_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `tracelogic_db`;

-- ============================================================================
-- RINGKASAN RELASI (ERD ASCII):
--
--   [users] 1 ──────────< N [user_progress] N >────────── 1 [questions]
--      │                                                        ▲
--      │                                                        │ N
--      └──────< N [attempt_logs] N >────────────────────────────┘
--                                                               │
--   [courses] 1 ────────< N [modules] 1 ────────────────────────┘
--
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TABEL USERS
-- Menyimpan akun pengguna/pelajar TraceLogic.
-- ----------------------------------------------------------------------------
-- [LOKASI EDIT: Struktur Akun Pengguna (users)]
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. TABEL COURSES
-- Menyimpan daftar 5 bahasa pemrograman (C, C++, PHP, Java, Python).
-- ----------------------------------------------------------------------------
-- [LOKASI EDIT: Daftar Bahasa Pemrograman & Metadata Course (courses)]
-- Catatan: Jika ingin menambah bahasa pemrograman baru (misal 'go' atau 'js'),
-- tambahkan nilainya ke dalam daftar ENUM pada kolom `slug`.
CREATE TABLE IF NOT EXISTS `courses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(50) NOT NULL,
  `tier` ENUM('basic', 'intermediate') NOT NULL DEFAULT 'basic',
  `language_name` VARCHAR(50) NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `file_name` VARCHAR(50) NOT NULL COMMENT 'Contoh: main.c, main.cpp, index.php, Main.java, main.py',
  `badge_color` VARCHAR(20) NOT NULL COMMENT 'Kode warna hex untuk UI badge, misal: #3B82F6',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_courses_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. TABEL MODULES
-- Menyimpan 4 tingkatan level berjenjang untuk setiap bahasa + materi bacaan.
-- ----------------------------------------------------------------------------
-- [LOKASI EDIT: Level Berjenjang & Materi Bacaan (modules)]
-- Contoh struktur JSON untuk `lesson_content`:
-- {
--   "intro": "Pengenalan variabel dan tipe data dasar...",
--   "syntax_breakdown": [
--     { "token": "int x = 5;", "label": "Deklarasi Variabel", "explanation": "..." }
--   ],
--   "code_example": {
--     "code": "int x = 5;\nprintf(\"%d\", x);",
--     "output": "5"
--   }
-- }
CREATE TABLE IF NOT EXISTS `modules` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `course_id` INT UNSIGNED NOT NULL,
  `level_number` TINYINT UNSIGNED NOT NULL COMMENT 'Tingkatan level: 1 sampai 4',
  `title` VARCHAR(150) NOT NULL,
  `subtitle` VARCHAR(255) DEFAULT NULL,
  `lesson_content` JSON NOT NULL COMMENT 'JSON berisi intro, bedah sintaks/variabel/fungsi, dan contoh kode',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_modules_course_level` (`course_id`, `level_number`),
  CONSTRAINT `chk_modules_level_range` CHECK (`level_number` BETWEEN 1 AND 4),
  CONSTRAINT `fk_modules_course`
    FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. TABEL QUESTIONS
-- Menyimpan soal latihan Code-Tracing untuk setiap modul.
-- ----------------------------------------------------------------------------
-- [LOKASI EDIT: Bank Soal Code-Tracing & Aturan Diagnostik (questions)]
-- Tipe soal (`question_type`):
--   - 'trace_table'     : Mengisi tabel perubahan nilai variabel tiap baris eksekusi
--   - 'code_completion' : Melengkapi potongan kode yang kosong
--   - 'flow_prediction' : Memprediksi alur eksekusi / output akhir program
CREATE TABLE IF NOT EXISTS `questions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `module_id` INT UNSIGNED NOT NULL,
  `question_type` ENUM('trace_table', 'code_completion', 'flow_prediction') NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `instruction` TEXT NOT NULL,
  `code_lines` JSON NOT NULL COMMENT 'Array baris kode yang ditampilkan di editor',
  `execution_steps` JSON NOT NULL COMMENT 'Urutan langkah eksekusi baris demi baris untuk visualisasi trace',
  `question_config` JSON NOT NULL COMMENT 'Konfigurasi UI soal (kolom tabel trace, pilihan ganda, atau slot kosong)',
  `expected_answer` JSON NOT NULL COMMENT 'Kunci jawaban terstruktur sesuai question_type',
  `diagnostic_rules` JSON NOT NULL COMMENT 'Aturan feedback otomatis berdasarkan pola kesalahan jawaban user',
  PRIMARY KEY (`id`),
  KEY `idx_questions_module` (`module_id`),
  CONSTRAINT `fk_questions_module`
    FOREIGN KEY (`module_id`) REFERENCES `modules` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. TABEL USER_PROGRESS
-- Menyimpan status ketuntasan user pada masing-masing soal (1 baris per user-soal).
-- ----------------------------------------------------------------------------
-- [LOKASI EDIT: Pelacakan Progress Ketuntasan User (user_progress)]
CREATE TABLE IF NOT EXISTS `user_progress` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `question_id` INT UNSIGNED NOT NULL,
  `is_completed` BOOLEAN NOT NULL DEFAULT FALSE,
  `completed_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_progress_user_question` (`user_id`, `question_id`),
  KEY `idx_user_progress_status` (`user_id`, `is_completed`),
  CONSTRAINT `fk_user_progress_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_user_progress_question`
    FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. TABEL ATTEMPT_LOGS
-- Menyimpan riwayat setiap percobaan jawaban user untuk analitik & diagnostik.
-- ----------------------------------------------------------------------------
-- [LOKASI EDIT: Log Riwayat Percobaan & Feedback Diagnostik (attempt_logs)]
CREATE TABLE IF NOT EXISTS `attempt_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `question_id` INT UNSIGNED NOT NULL,
  `submitted_answer` JSON NOT NULL,
  `status` ENUM('PASSED', 'FAILED') NOT NULL,
  `feedback_given` TEXT DEFAULT NULL,
  `duration_seconds` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_attempt_logs_user_question` (`user_id`, `question_id`, `created_at`),
  CONSTRAINT `fk_attempt_logs_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_attempt_logs_question`
    FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
