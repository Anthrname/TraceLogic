-- ============================================================================
-- TRACELOGIC INITIAL SEED DATA (MySQL 8.0+)
-- Berisi: 1 User Uji Coba, 5 Courses, 20 Modules (4 Level x 5 Bahasa),
-- dan 14 Soal Code-Tracing (Lengkap L1-L4 untuk C & Python; Sampel L1-L2 untuk C++, PHP, Java).
-- ============================================================================

USE `tracelogic_db`;

-- ============================================================================
-- 1. SEED USERS (AKUN PENGGUNA UJI COBA)
-- ============================================================================
INSERT INTO `users` (`name`, `email`, `password_hash`) VALUES
(
  'Mahasiswa Praktikum',
  'praktikum@kampus.ac.id',
  -- Hash bcrypt placeholder untuk password demo: "password123"
  '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW'
);

-- ============================================================================
-- 2. SEED COURSES (5 BAHASA PEMROGRAMAN)
-- ============================================================================
INSERT INTO `courses` (`slug`, `language_name`, `title`, `description`, `file_name`, `badge_color`) VALUES
(
  'c',
  'C',
  'Belajar Dasar Pemrograman C',
  'Pahami fondasi logika pemrograman prosedural, tipe data statis, array, dan fungsi menggunakan bahasa C.',
  'main.c',
  '#2563EB'
),
(
  'cpp',
  'C++',
  'Belajar Dasar Pemrograman C++',
  'Pelajari dasar pemrograman C++ modern mulai dari I/O stream, percabangan, struktur data, hingga fungsi.',
  'main.cpp',
  '#4F46E5'
),
(
  'php',
  'PHP',
  'Belajar Dasar Pemrograman PHP',
  'Kuasai dasar logika server-side scripting dengan PHP: variabel dinamis, kontrol alur, array asosiatif, dan fungsi.',
  'index.php',
  '#7C3AED'
),
(
  'java',
  'Java',
  'Belajar Dasar Pemrograman Java',
  'Bangun pemahaman kuat tentang sintaks Java, tipe data ketat, perulangan, array, dan method terstruktur.',
  'Main.java',
  '#EA580C'
),
(
  'python',
  'Python',
  'Belajar Dasar Pemrograman Python',
  'Mulai belajar pemrograman dengan sintaks Python yang ringkas, list, logika alur kontrol, dan fungsi modular.',
  'main.py',
  '#059669'
);

-- ============================================================================
-- 3. SEED MODULES & QUESTIONS
-- ============================================================================

-- ============================================================================
-- === COURSE: C | LEVEL 1 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c'),
  1,
  'Fondasi Sintaks & I/O',
  'Variabel, tipe data int, dan fungsi printf() di bahasa C',
  '{
    "intro": "Pada bahasa C, setiap variabel harus dideklarasikan tipe datanya terlebih dahulu sebelum digunakan. Untuk menampilkan output ke layar, kita menggunakan fungsi printf() dari pustaka stdio.h.",
    "syntax_breakdown": [
      { "token": "#include <stdio.h>", "label": "Header Pustaka I/O", "explanation": "Menyertakan pustaka standar input-output agar fungsi printf() dapat dikenali compiler." },
      { "token": "int nilai = 10;", "label": "Deklarasi Variabel", "explanation": "Membuat variabel bernama nilai bertipe bilangan bulat (int) dengan nilai awal 10." },
      { "token": "printf(\\"%d\\", nilai);", "label": "Fungsi Output", "explanation": "Mencetak nilai variabel bertipe int menggunakan format specifier %d." }
    ],
    "code_example": {
      "code": "#include <stdio.h>\\nint main() {\\n  int a = 4;\\n  int b = a + 3;\\n  printf(\\"%d\\", b);\\n  return 0;\\n}",
      "output": "7"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c' AND m.level_number = 1),
  'trace_table',
  'Lacak Nilai Variabel Sederhana (C)',
  'Isi perubahan nilai variabel a dan b pada setiap langkah eksekusi kode C berikut.',
  '["int a = 5;", "int b = a + 2;", "a = b * 2;", "printf(\\"%d\\", a);"]',
  '[
    { "step": 1, "line": 1, "variables": { "a": 5, "b": null }, "note": "Variabel a diinisialisasi dengan 5" },
    { "step": 2, "line": 2, "variables": { "a": 5, "b": 7 }, "note": "Variabel b diisi a + 2 = 7" },
    { "step": 3, "line": 3, "variables": { "a": 14, "b": 7 }, "note": "Variabel a diperbarui menjadi b * 2 = 14" }
  ]',
  '{ "columns": ["step", "line", "a", "b"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "a": 5, "b": 7 }, "3": { "a": 14, "b": 7 } } }',
  '[
    { "condition": "row_3_a == 10", "feedback": "Perhatikan baris 3: a dikalikan dari nilai b (7), bukan nilai awal a (5)." },
    { "condition": "default", "feedback": "Periksa kembali urutan penugasan variabel dari atas ke bawah." }
  ]'
);

-- === COURSE: C | LEVEL 2 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c'),
  2,
  'Logika & Alur Kontrol',
  'Percabangan if-else dan perulangan for di bahasa C',
  '{
    "intro": "Alur kontrol menentukan blok kode mana yang dijalankan berdasarkan kondisi logika (if-else) atau diulang selama syarat terpenuhi (for).",
    "syntax_breakdown": [
      { "token": "if (x > 5) { ... } else { ... }", "label": "Percabangan if-else", "explanation": "Mengevaluasi kondisi x > 5; jika benar blok if berjalan, jika salah blok else berjalan." },
      { "token": "for (int i = 0; i < 3; i++)", "label": "Perulangan for", "explanation": "Mengulang blok kode sebanyak 3 kali dengan nilai i berturut-turut 0, 1, dan 2." }
    ],
    "code_example": {
      "code": "int total = 0;\\nfor (int i = 1; i <= 3; i++) {\\n  total = total + i;\\n}\\nprintf(\\"%d\\", total);",
      "output": "6"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Output Perulangan & Kondisi (C)',
  'Amati potongan kode berikut dan tentukan nilai akhir yang dicetak oleh printf().',
  '["int sum = 0;", "for (int i = 1; i <= 4; i++) {", "  if (i % 2 == 0) {", "    sum += i;", "  }", "}", "printf(\\"%d\\", sum);"]',
  '[
    { "step": 1, "line": 1, "variables": { "sum": 0, "i": null }, "note": "Inisialisasi sum = 0" },
    { "step": 2, "line": 3, "variables": { "sum": 0, "i": 1 }, "note": "i = 1 (ganjil), kondisi false" },
    { "step": 3, "line": 4, "variables": { "sum": 2, "i": 2 }, "note": "i = 2 (genap), sum menjadi 2" },
    { "step": 4, "line": 3, "variables": { "sum": 2, "i": 3 }, "note": "i = 3 (ganjil), kondisi false" },
    { "step": 5, "line": 4, "variables": { "sum": 6, "i": 4 }, "note": "i = 4 (genap), sum menjadi 6" }
  ]',
  '{ "prompt": "Apa output akhir dari program di atas?", "options": ["4", "6", "10", "2"] }',
  '{ "selected": "6" }',
  '[
    { "condition": "selected == 10", "feedback": "Angka 10 adalah jumlah semua i (1+2+3+4). Ingat ada syarat if (i % 2 == 0) sehingga hanya angka genap yang dijumlahkan." },
    { "condition": "selected == 4", "feedback": "Baris 4 menjumlahkan i ke sum, bukan mengganti nilai sum dengan i terakhir." }
  ]'
);

-- === COURSE: C | LEVEL 3 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c'),
  3,
  'Struktur Data Dasar',
  'Array satu dimensi dan pengaksesan indeks di bahasa C',
  '{
    "intro": "Array di bahasa C menyimpan sekumpulan data bertipe sama dalam lokasi memori berurutan. Indeks array selalu dimulai dari 0.",
    "syntax_breakdown": [
      { "token": "int arr[3] = {10, 20, 30};", "label": "Deklarasi Array", "explanation": "Membuat array berisi 3 elemen bertipe int dengan indeks 0, 1, dan 2." },
      { "token": "arr[1]", "label": "Akses Elemen Array", "explanation": "Mengambil elemen ke-2 (indeks 1), yaitu bernilai 20." }
    ],
    "code_example": {
      "code": "int data[3] = {2, 4, 6};\\ndata[1] = data[0] + data[2];\\nprintf(\\"%d\\", data[1]);",
      "output": "8"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Akses Indeks Array (C)',
  'Lengkapi baris ke-2 agar variabel hasil bernilai 15 (penjumlahan elemen pertama dan elemen terakhir array).',
  '["int angka[3] = {5, 8, 10};", "int hasil = ___;", "printf(\\"%d\\", hasil);"]',
  '[
    { "step": 1, "line": 1, "variables": { "angka": [5, 8, 10] }, "note": "Array angka berisi [5, 8, 10]" },
    { "step": 2, "line": 2, "variables": { "angka": [5, 8, 10], "hasil": 15 }, "note": "angka[0] + angka[2] = 5 + 10 = 15" }
  ]',
  '{ "blank_line": 2, "options": ["angka[0] + angka[2]", "angka[1] + angka[3]", "angka[1] + angka[2]", "angka[0] + angka[1]"] }',
  '{ "selected": "angka[0] + angka[2]" }',
  '[
    { "condition": "selected == ''angka[1] + angka[3]''", "feedback": "Indeks array di C dimulai dari 0. Indeks 3 berada di luar batas array berukuran 3 (out of bounds)." },
    { "condition": "default", "feedback": "Elemen pertama berada di indeks 0 dan elemen terakhir array ukuran 3 berada di indeks 2." }
  ]'
);

-- === COURSE: C | LEVEL 4 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c'),
  4,
  'Modularitas & Ujian Akhir',
  'Pembuatan fungsi dengan parameter dan return value di bahasa C',
  '{
    "intro": "Fungsi memungkinkan kita memecah program besar menjadi blok kode yang dapat dipanggil berulang kali serta mengembalikan nilai menggunakan return.",
    "syntax_breakdown": [
      { "token": "int kaliDua(int n)", "label": "Definisi Fungsi", "explanation": "Fungsi bernama kaliDua yang menerima 1 parameter int dan mengembalikan nilai bertipe int." },
      { "token": "return n * 2;", "label": "Nilai Kembalian", "explanation": "Mengirim hasil perhitungan kembali ke pemanggil fungsi." }
    ],
    "code_example": {
      "code": "int tambah(int x, int y) {\\n  return x + y;\\n}\\nint main() {\\n  int r = tambah(3, 4);\\n  printf(\\"%d\\", r);\\n}",
      "output": "7"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c' AND m.level_number = 4),
  'trace_table',
  'Ujian Akhir: Trace Pemanggilan Fungsi (C)',
  'Lacak nilai variabel n di dalam fungsi proses() dan variabel res di fungsi main().',
  '["int proses(int n) {", "  n = n + 3;", "  return n * 2;", "}", "int main() {", "  int x = 4;", "  int res = proses(x);", "}"]',
  '[
    { "step": 1, "line": 6, "variables": { "x": 4, "res": null }, "note": "x di main() bernilai 4" },
    { "step": 2, "line": 2, "variables": { "x": 4, "n": 7 }, "note": "Parameter n (salinan x) menjadi 4 + 3 = 7" },
    { "step": 3, "line": 7, "variables": { "x": 4, "res": 14 }, "note": "proses(x) mengembalikan 7 * 2 = 14 ke res" }
  ]',
  '{ "columns": ["step", "line", "x", "res"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "x": 4, "res": null }, "3": { "x": 4, "res": 14 } } }',
  '[
    { "condition": "row_3_x == 7", "feedback": "Bahasa C menggunakan pass-by-value; mengubah n di dalam fungsi proses() tidak mengubah nilai x di main()." },
    { "condition": "default", "feedback": "Ikuti alur dari main() baris 6 -> masuk ke proses() -> kembali ke baris 7." }
  ]'
);

-- ============================================================================
-- === COURSE: C++ | LEVEL 1 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp'),
  1,
  'Fondasi Sintaks & I/O',
  'Variabel dan output menggunakan std::cout di bahasa C++',
  '{
    "intro": "C++ menggunakan stream iostream dan objek std::cout dengan operator << untuk menampilkan output secara aman terhadap tipe data.",
    "syntax_breakdown": [
      { "token": "#include <iostream>", "label": "Header Stream", "explanation": "Menyertakan pustaka input-output standar C++." },
      { "token": "std::cout << x;", "label": "Output Stream", "explanation": "Mencetak nilai variabel x ke layar tanpa perlu format specifier seperti %d." }
    ],
    "code_example": {
      "code": "#include <iostream>\\nint main() {\\n  int skor = 15;\\n  std::cout << skor + 5;\\n  return 0;\\n}",
      "output": "20"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp' AND m.level_number = 1),
  'trace_table',
  'Lacak Perubahan Variabel (C++)',
  'Lacak nilai variabel p dan q hingga baris terakhir.',
  '["int p = 8;", "int q = p - 3;", "p = q + 10;", "std::cout << p;"]',
  '[
    { "step": 1, "line": 1, "variables": { "p": 8, "q": null }, "note": "p diinisialisasi 8" },
    { "step": 2, "line": 2, "variables": { "p": 8, "q": 5 }, "note": "q = 8 - 3 = 5" },
    { "step": 3, "line": 3, "variables": { "p": 15, "q": 5 }, "note": "p diperbarui menjadi 5 + 10 = 15" }
  ]',
  '{ "columns": ["step", "line", "p", "q"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "p": 8, "q": 5 }, "3": { "p": 15, "q": 5 } } }',
  '[
    { "condition": "default", "feedback": "Pastikan nilai p di baris 3 dihitung menggunakan nilai q terbaru (5)." }
  ]'
);

-- === COURSE: C++ | LEVEL 2 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp'),
  2,
  'Logika & Alur Kontrol',
  'Percabangan if-else dan perulangan while di bahasa C++',
  '{
    "intro": "Perulangan while di C++ terus menjalankan blok kode selama kondisi bernilai true.",
    "syntax_breakdown": [
      { "token": "while (n > 0)", "label": "Perulangan while", "explanation": "Mengecek kondisi n > 0 sebelum setiap iterasi dijalankan." },
      { "token": "n--;", "label": "Operator Decrement", "explanation": "Mengurangi nilai variabel n sebesar 1." }
    ],
    "code_example": {
      "code": "int n = 3, hasil = 1;\\nwhile (n > 0) {\\n  hasil *= 2;\\n  n--;\\n}\\nstd::cout << hasil;",
      "output": "8"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Output Loop While (C++)',
  'Tentukan output yang dicetak oleh std::cout setelah loop while selesai.',
  '["int c = 1;", "int total = 0;", "while (c <= 3) {", "  total += c * 2;", "  c++;", "}", "std::cout << total;"]',
  '[
    { "step": 1, "line": 4, "variables": { "c": 1, "total": 2 }, "note": "Iterasi 1: total = 0 + 2 = 2" },
    { "step": 2, "line": 4, "variables": { "c": 2, "total": 6 }, "note": "Iterasi 2: total = 2 + 4 = 6" },
    { "step": 3, "line": 4, "variables": { "c": 3, "total": 12 }, "note": "Iterasi 3: total = 6 + 6 = 12" }
  ]',
  '{ "prompt": "Nilai apa yang dicetak oleh std::cout?", "options": ["6", "10", "12", "14"] }',
  '{ "selected": "12" }',
  '[
    { "condition": "selected == 6", "feedback": "Nilai 6 hanya hasil c * 2 pada iterasi terakhir, bukan akumulasi total += c * 2." }
  ]'
);

-- === COURSE: C++ | LEVEL 3 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp'),
  3,
  'Struktur Data Dasar',
  'Penggunaan std::vector sebagai array dinamis di C++',
  '{
    "intro": "Selain array statis, C++ menyediakan std::vector dari pustaka <vector> yang ukurannya dapat bertambah secara dinamis dengan push_back().",
    "syntax_breakdown": [
      { "token": "std::vector<int> v = {1, 2};", "label": "Inisialisasi Vector", "explanation": "Membuat vector bertipe int berisi elemen awal 1 dan 2." },
      { "token": "v.push_back(3);", "label": "Tambah Elemen", "explanation": "Menambahkan angka 3 ke posisi paling belakang vector." }
    ],
    "code_example": {
      "code": "std::vector<int> v = {10, 20};\\nv.push_back(30);\\nstd::cout << v.size();",
      "output": "3"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Operasi Vector (C++)',
  'Lengkapi baris ke-2 agar angka 40 ditambahkan ke bagian belakang vector skor.',
  '["std::vector<int> skor = {10, 25};", "___", "std::cout << skor[2];"]',
  '[
    { "step": 1, "line": 1, "variables": { "skor": [10, 25] }, "note": "Vector skor berisi [10, 25]" },
    { "step": 2, "line": 2, "variables": { "skor": [10, 25, 40] }, "note": "40 ditambahkan ke indeks 2" }
  ]',
  '{ "blank_line": 2, "options": ["skor.push_back(40);", "skor.append(40);", "skor.add(40);", "skor[2] = 40;"] }',
  '{ "selected": "skor.push_back(40);" }',
  '[
    { "condition": "selected == ''skor[2] = 40;''", "feedback": "Indeks 2 belum dialokasikan pada vector berukuran 2. Gunakan push_back() untuk menambah elemen baru." },
    { "condition": "default", "feedback": "Pada std::vector C++, metode yang benar untuk menambah elemen di akhir adalah push_back()." }
  ]'
);

-- === COURSE: C++ | LEVEL 4 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp'),
  4,
  'Modularitas & Ujian Akhir',
  'Fungsi dan parameter referensi (&) di bahasa C++',
  '{
    "intro": "C++ mendukung pass-by-reference menggunakan tanda &, sehingga fungsi dapat memodifikasi langsung variabel asli milik pemanggil.",
    "syntax_breakdown": [
      { "token": "void tambahLima(int &x)", "label": "Parameter Referensi", "explanation": "Tanda & membuat x merujuk langsung ke variabel asli yang dikirim." }
    ],
    "code_example": {
      "code": "void ubah(int &a) { a += 5; }\\nint main() {\\n  int k = 10;\\n  ubah(k);\\n  std::cout << k;\\n}",
      "output": "15"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp' AND m.level_number = 4),
  'trace_table',
  'Ujian Akhir: Trace Pass-by-Reference (C++)',
  'Lacak nilai variabel k dan m pada fungsi main() saat fungsi tambah() menggunakan referensi (&).',
  '["void tambah(int &x) {", "  x = x + 6;", "}", "int main() {", "  int k = 10;", "  int m = k;", "  tambah(k);", "}"]',
  '[
    { "step": 1, "line": 5, "variables": { "k": 10, "m": null }, "note": "k diinisialisasi 10" },
    { "step": 2, "line": 6, "variables": { "k": 10, "m": 10 }, "note": "m menyalin nilai k = 10" },
    { "step": 3, "line": 7, "variables": { "k": 16, "m": 10 }, "note": "tambah(k) mengubah k asli menjadi 16, m tetap 10" }
  ]',
  '{ "columns": ["step", "line", "k", "m"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "k": 10, "m": 10 }, "3": { "k": 16, "m": 10 } } }',
  '[
    { "condition": "row_3_k == 10", "feedback": "Parameter int &x adalah referensi (&), sehingga perubahan pada x langsung mengubah nilai k di main()." },
    { "condition": "default", "feedback": "k berubah menjadi 16 karena pass-by-reference, sedangkan m adalah salinan nilai lama (10)." }
  ]'
);

-- ============================================================================
-- === COURSE: PHP | LEVEL 1 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php'),
  1,
  'Fondasi Sintaks & I/O',
  'Variabel bertanda $ dan perintah echo di bahasa PHP',
  '{
    "intro": "PHP adalah bahasa scripting bertipe dinamis. Setiap nama variabel wajib diawali tanda dolar ($) dan output ditampilkan menggunakan echo.",
    "syntax_breakdown": [
      { "token": "$harga = 5000;", "label": "Variabel PHP", "explanation": "Membuat variabel $harga tanpa perlu menuliskan tipe data secara eksplisit." },
      { "token": "echo $harga;", "label": "Perintah Output", "explanation": "Menampilkan isi variabel $harga ke output." }
    ],
    "code_example": {
      "code": "<?php\\n$a = 10;\\n$b = $a * 3;\\necho $b;\\n?>",
      "output": "30"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php' AND m.level_number = 1),
  'trace_table',
  'Lacak Variabel Dinamis (PHP)',
  'Lacak perubahan nilai variabel $x dan $y pada setiap baris kode PHP berikut.',
  '["$x = 12;", "$y = $x / 3;", "$x = $x - $y;", "echo $x;"]',
  '[
    { "step": 1, "line": 1, "variables": { "$x": 12, "$y": null }, "note": "$x bernilai 12" },
    { "step": 2, "line": 2, "variables": { "$x": 12, "$y": 4 }, "note": "$y = 12 / 3 = 4" },
    { "step": 3, "line": 3, "variables": { "$x": 8, "$y": 4 }, "note": "$x = 12 - 4 = 8" }
  ]',
  '{ "columns": ["step", "line", "$x", "$y"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "$x": 12, "$y": 4 }, "3": { "$x": 8, "$y": 4 } } }',
  '[
    { "condition": "default", "feedback": "Perhatikan baris 3: $x dikurangi dengan $y (4), sehingga menjadi 8." }
  ]'
);

-- === COURSE: PHP | LEVEL 2 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php'),
  2,
  'Logika & Alur Kontrol',
  'Percabangan if-elseif-else dan perulangan foreach di PHP',
  '{
    "intro": "Selain if-else standar, PHP menggunakan elseif untuk mengecek beberapa kondisi berurutan dengan rapi.",
    "syntax_breakdown": [
      { "token": "if ($nilai >= 80) { ... } elseif ($nilai >= 60) { ... }", "label": "Percabangan Berantai", "explanation": "Mengevaluasi kondisi dari atas; blok pertama yang bernilai true akan dijalankan." }
    ],
    "code_example": {
      "code": "$nilai = 75;\\nif ($nilai >= 80) { echo \\"A\\"; }\\nelseif ($nilai >= 70) { echo \\"B\\"; }\\nelse { echo \\"C\\"; }",
      "output": "B"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Cabang Eksekusi (PHP)',
  'Tentukan teks yang akan dicetak oleh kode percabangan PHP berikut.',
  '["$poin = 65;", "if ($poin >= 80) {", "  echo \\"Lulus Baik\\";", "} elseif ($poin >= 60) {", "  echo \\"Lulus\\";", "} else {", "  echo \\"Mengulang\\";", "}"]',
  '[
    { "step": 1, "line": 1, "variables": { "$poin": 65 }, "note": "$poin = 65" },
    { "step": 2, "line": 2, "variables": { "$poin": 65 }, "note": "65 >= 80 bernilai false" },
    { "step": 3, "line": 4, "variables": { "$poin": 65 }, "note": "65 >= 60 bernilai true, cetak Lulus" }
  ]',
  '{ "prompt": "Output apa yang tampil di layar?", "options": ["Lulus Baik", "Lulus", "Mengulang", "Tidak ada output"] }',
  '{ "selected": "Lulus" }',
  '[
    { "condition": "default", "feedback": "Nilai 65 tidak memenuhi >= 80, tetapi memenuhi kondisi elseif ($poin >= 60)." }
  ]'
);

-- === COURSE: PHP | LEVEL 3 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php'),
  3,
  'Struktur Data Dasar',
  'Array terindeks dan Array Asosiatif (key => value) di PHP',
  '{
    "intro": "Array di PHP sangat fleksibel dan dapat menggunakan pasangan key => value (array asosiatif) untuk menyimpan data terstruktur.",
    "syntax_breakdown": [
      { "token": "$user = [\\"nama\\" => \\"Budi\\", \\"umur\\" => 20];", "label": "Array Asosiatif", "explanation": "Menyimpan data dengan kunci string seperti nama dan umur." }
    ],
    "code_example": {
      "code": "$mhs = [\\"nama\\" => \\"Sari\\", \\"sks\\" => 20];\\necho $mhs[\\"sks\\"];",
      "output": "20"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Akses Array Asosiatif (PHP)',
  'Lengkapi baris ke-2 agar mencetak nilai 85 dari key "nilai" pada array asosiatif $rapor.',
  '["$rapor = [\\"nama\\" => \\"Rina\\", \\"nilai\\" => 85];", "echo ___;"]',
  '[
    { "step": 1, "line": 1, "variables": { "$rapor": { "nama": "Rina", "nilai": 85 } }, "note": "Array asosiatif $rapor dibuat" },
    { "step": 2, "line": 2, "variables": { "$rapor": { "nama": "Rina", "nilai": 85 } }, "note": "Mengakses key nilai menghasilkan 85" }
  ]',
  '{ "blank_line": 2, "options": ["$rapor[\\"nilai\\"]", "$rapor[1]", "$rapor->nilai", "$rapor.nilai"] }',
  '{ "selected": "$rapor[\\"nilai\\"]" }',
  '[
    { "condition": "selected == ''$rapor[1]''", "feedback": "Array asosiatif diakses menggunakan nama key string-nya (\\"nilai\\"), bukan indeks angka." },
    { "condition": "default", "feedback": "Gunakan sintaks kurung siku dengan nama key: $rapor[\\"nilai\\"]." }
  ]'
);

-- === COURSE: PHP | LEVEL 4 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php'),
  4,
  'Modularitas & Ujian Akhir',
  'Mendefinisikan function dan default parameter di PHP',
  '{
    "intro": "Fungsi di PHP dideklarasikan dengan kata kunci function dan dapat memiliki nilai parameter bawaan (default).",
    "syntax_breakdown": [
      { "token": "function hitung($a, $b = 2)", "label": "Default Parameter", "explanation": "Jika argumen $b tidak dikirim saat pemanggilan, nilainya otomatis 2." }
    ],
    "code_example": {
      "code": "function kali($x, $y = 2) {\\n  return $x * $y;\\n}\\necho kali(5);",
      "output": "10"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php' AND m.level_number = 4),
  'flow_prediction',
  'Ujian Akhir: Prediksi Default Parameter (PHP)',
  'Tentukan output yang dicetak oleh echo pada kode fungsi PHP berikut.',
  '["function hitung($a, $b = 3) {", "  return $a + $b * 2;", "}", "$hasil = hitung(4);", "echo $hasil;"]',
  '[
    { "step": 1, "line": 4, "variables": { "$a": 4, "$b": 3 }, "note": "$b memakai nilai default 3" },
    { "step": 2, "line": 2, "variables": { "$a": 4, "$b": 3 }, "note": "Perkalian didahulukan: 4 + (3 * 2) = 10" },
    { "step": 3, "line": 5, "variables": { "$hasil": 10 }, "note": "echo mencetak 10" }
  ]',
  '{ "prompt": "Berapakah nilai yang dicetak oleh echo $hasil?", "options": ["10", "14", "7", "8"] }',
  '{ "selected": "10" }',
  '[
    { "condition": "selected == 14", "feedback": "Ingat prioritas operator: perkalian ($b * 2) dikerjakan lebih dulu sebelum penjumlahan ($a + ...)." },
    { "condition": "default", "feedback": "Karena argumen kedua tidak dikirim, $b bernilai default 3, sehingga 4 + (3 * 2) = 10." }
  ]'
);

-- ============================================================================
-- === COURSE: JAVA | LEVEL 1 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java'),
  1,
  'Fondasi Sintaks & I/O',
  'Struktur class, variabel int, dan System.out.println() di Java',
  '{
    "intro": "Semua kode program Java berada di dalam class, dengan titik masuk eksekusi pada method public static void main(String[] args).",
    "syntax_breakdown": [
      { "token": "int angka = 7;", "label": "Deklarasi Variabel", "explanation": "Mendeklarasikan variabel angka bertipe bilangan bulat." },
      { "token": "System.out.println(angka);", "label": "Output Konsol", "explanation": "Mencetak nilai angka ke konsol diikuti baris baru." }
    ],
    "code_example": {
      "code": "public class Main {\\n  public static void main(String[] args) {\\n    int x = 6;\\n    System.out.println(x * 2);\\n  }\\n}",
      "output": "12"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java' AND m.level_number = 1),
  'trace_table',
  'Lacak Operasi Aritmatika (Java)',
  'Isi nilai variabel a dan b pada setiap langkah eksekusi kode Java berikut.',
  '["int a = 9;", "int b = a % 4;", "a = a + b;", "System.out.println(a);"]',
  '[
    { "step": 1, "line": 1, "variables": { "a": 9, "b": null }, "note": "a = 9" },
    { "step": 2, "line": 2, "variables": { "a": 9, "b": 1 }, "note": "9 % 4 (sisa bagi) = 1" },
    { "step": 3, "line": 3, "variables": { "a": 10, "b": 1 }, "note": "a = 9 + 1 = 10" }
  ]',
  '{ "columns": ["step", "line", "a", "b"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "a": 9, "b": 1 }, "3": { "a": 10, "b": 1 } } }',
  '[
    { "condition": "row_2_b == 2", "feedback": "Operator % adalah sisa bagi (modulo), bukan hasil bagi bulat. Sisa bagi 9 dibagi 4 adalah 1." }
  ]'
);

-- === COURSE: JAVA | LEVEL 2 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java'),
  2,
  'Logika & Alur Kontrol',
  'Percabangan if-else dan perulangan for di bahasa Java',
  '{
    "intro": "Sintaks if-else dan for di Java mirip dengan C/C++, menggunakan tanda kurung kurawal {} untuk membatasi blok eksekusi.",
    "syntax_breakdown": [
      { "token": "for (int i = 0; i < 3; i++)", "label": "Perulangan for", "explanation": "Menjalankan isi blok sebanyak 3 kali untuk i = 0, 1, 2." }
    ],
    "code_example": {
      "code": "int res = 1;\\nfor (int i = 1; i <= 3; i++) {\\n  res = res * i;\\n}\\nSystem.out.println(res);",
      "output": "6"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java' AND m.level_number = 2),
  'code_completion',
  'Lengkapi Kondisi Perulangan (Java)',
  'Lengkapi kondisi pada baris ke-2 agar perulangan berjalan tepat 3 kali (mencetak 0, 1, 2).',
  '["int count = 0;", "for (int i = 0; ___; i++) {", "  count++;", "}", "System.out.println(count);"]',
  '[
    { "step": 1, "line": 2, "variables": { "i": 0, "count": 1 }, "note": "Iterasi 1" },
    { "step": 2, "line": 2, "variables": { "i": 1, "count": 2 }, "note": "Iterasi 2" },
    { "step": 3, "line": 2, "variables": { "i": 2, "count": 3 }, "note": "Iterasi 3, lalu berhenti saat i = 3" }
  ]',
  '{ "blank_line": 2, "options": ["i < 3", "i <= 3", "i < 2", "i > 3"] }',
  '{ "selected": "i < 3" }',
  '[
    { "condition": "selected == ''i <= 3''", "feedback": "Jika dimulai dari i = 0, kondisi i <= 3 akan berjalan 4 kali (0, 1, 2, 3)." }
  ]'
);

-- === COURSE: JAVA | LEVEL 3 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java'),
  3,
  'Struktur Data Dasar',
  'Array bertipe tetap dan properti .length di bahasa Java',
  '{
    "intro": "Array di Java merupakan objek yang memiliki properti .length untuk mengetahui jumlah elemennya secara langsung.",
    "syntax_breakdown": [
      { "token": "int[] nums = {3, 6, 9};", "label": "Deklarasi Array Java", "explanation": "Membuat array int dengan 3 elemen." },
      { "token": "nums.length", "label": "Properti Panjang Array", "explanation": "Mengembalikan jumlah elemen pada array nums (bernilai 3)." }
    ],
    "code_example": {
      "code": "int[] nums = {3, 6, 9};\\nSystem.out.println(nums.length);",
      "output": "3"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java' AND m.level_number = 3),
  'flow_prediction',
  'Prediksi Output Properti Array (Java)',
  'Tentukan angka yang dicetak oleh System.out.println() pada kode array Java berikut.',
  '["int[] data = {4, 8, 12, 16};", "int total = data[0] + data.length;", "System.out.println(total);"]',
  '[
    { "step": 1, "line": 1, "variables": { "data": [4, 8, 12, 16] }, "note": "Array data memiliki 4 elemen" },
    { "step": 2, "line": 2, "variables": { "data[0]": 4, "data.length": 4, "total": 8 }, "note": "total = 4 + 4 = 8" }
  ]',
  '{ "prompt": "Berapakah nilai total yang dicetak?", "options": ["8", "7", "20", "12"] }',
  '{ "selected": "8" }',
  '[
    { "condition": "selected == 20", "feedback": "data.length adalah jumlah elemen (4), bukan elemen terakhir array (16)." },
    { "condition": "default", "feedback": "data[0] bernilai 4 dan data.length bernilai 4, sehingga total = 8." }
  ]'
);

-- === COURSE: JAVA | LEVEL 4 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java'),
  4,
  'Modularitas & Ujian Akhir',
  'Pembuatan static method dan return value di bahasa Java',
  '{
    "intro": "Method di Java ditulis di dalam class. Untuk dipanggil langsung dari main(), method harus menggunakan kata kunci static.",
    "syntax_breakdown": [
      { "token": "static int kuadrat(int n)", "label": "Static Method", "explanation": "Method yang dapat dipanggil langsung di dalam class Main tanpa membuat objek baru." }
    ],
    "code_example": {
      "code": "static int kuadrat(int n) {\\n  return n * n;\\n}\\npublic static void main(String[] args) {\\n  System.out.println(kuadrat(4));\\n}",
      "output": "16"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java' AND m.level_number = 4),
  'trace_table',
  'Ujian Akhir: Trace Static Method (Java)',
  'Lacak nilai variabel x dan y pada fungsi main() saat memanggil static method hitung().',
  '["static int hitung(int n) {", "  return n * 3;", "}", "public static void main(String[] args) {", "  int x = 2;", "  int y = hitung(x) + 1;", "}"]',
  '[
    { "step": 1, "line": 5, "variables": { "x": 2, "y": null }, "note": "x diinisialisasi 2" },
    { "step": 2, "line": 6, "variables": { "x": 2, "y": 7 }, "note": "hitung(2) = 6, lalu + 1 menjadi y = 7" }
  ]',
  '{ "columns": ["step", "line", "x", "y"], "editable_rows": [1, 2] }',
  '{ "rows": { "1": { "x": 2, "y": null }, "2": { "x": 2, "y": 7 } } }',
  '[
    { "condition": "row_2_y == 6", "feedback": "Jangan lupa pada baris 6 hasil hitung(x) masih ditambah 1 (+ 1)." },
    { "condition": "default", "feedback": "hitung(2) mengembalikan 6, lalu y = 6 + 1 = 7." }
  ]'
);

-- ============================================================================
-- === COURSE: PYTHON | LEVEL 1 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python'),
  1,
  'Fondasi Sintaks & I/O',
  'Variabel dinamis dan fungsi print() di bahasa Python',
  '{
    "intro": "Python tidak memerlukan deklarasi tipe data maupun titik koma (;) di akhir baris. Output dicetak dengan fungsi print().",
    "syntax_breakdown": [
      { "token": "nama = \\"TraceLogic\\"", "label": "Variabel String", "explanation": "Membuat variabel bertipe teks (str) secara otomatis." },
      { "token": "print(x)", "label": "Fungsi Output", "explanation": "Menampilkan nilai variabel x ke terminal." }
    ],
    "code_example": {
      "code": "x = 7\\ny = x * 2\\nprint(y)",
      "output": "14"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python' AND m.level_number = 1),
  'trace_table',
  'Lacak Re-assignment Variabel (Python)',
  'Lacak nilai variabel a dan b pada setiap baris eksekusi Python berikut.',
  '["a = 4", "b = a + 6", "a = b - 3", "print(a)"]',
  '[
    { "step": 1, "line": 1, "variables": { "a": 4, "b": null }, "note": "a diisi 4" },
    { "step": 2, "line": 2, "variables": { "a": 4, "b": 10 }, "note": "b = 4 + 6 = 10" },
    { "step": 3, "line": 3, "variables": { "a": 7, "b": 10 }, "note": "a diperbarui menjadi 10 - 3 = 7" }
  ]',
  '{ "columns": ["step", "line", "a", "b"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "a": 4, "b": 10 }, "3": { "a": 7, "b": 10 } } }',
  '[
    { "condition": "row_3_a == 1", "feedback": "Perhatikan baris 3: a = b - 3 menggunakan nilai b (10), bukan nilai a lama (4)." }
  ]'
);

-- === COURSE: PYTHON | LEVEL 2 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python'),
  2,
  'Logika & Alur Kontrol',
  'Indentasi, percabangan if-elif-else, dan for range() di Python',
  '{
    "intro": "Python menggunakan indentasi (spasi di awal baris) sebagai penanda blok kode, bukan kurung kurawal {}. Fungsi range(n) menghasilkan urutan angka 0 sampai n-1.",
    "syntax_breakdown": [
      { "token": "for i in range(1, 4):", "label": "Perulangan range()", "explanation": "Mengulang untuk nilai i = 1, 2, dan 3 (batas atas 4 tidak ikut)." },
      { "token": "if x % 2 == 0:", "label": "Percabangan", "explanation": "Mengecek apakah x habis dibagi 2." }
    ],
    "code_example": {
      "code": "total = 0\\nfor i in range(1, 4):\\n  total += i\\nprint(total)",
      "output": "6"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Output range() & Kondisi (Python)',
  'Tentukan nilai akhir yang dicetak oleh fungsi print(hasil) berikut.',
  '["hasil = 0", "for i in range(1, 5):", "  if i != 3:", "    hasil += i", "print(hasil)"]',
  '[
    { "step": 1, "line": 4, "variables": { "i": 1, "hasil": 1 }, "note": "i=1 != 3 -> hasil = 1" },
    { "step": 2, "line": 4, "variables": { "i": 2, "hasil": 3 }, "note": "i=2 != 3 -> hasil = 3" },
    { "step": 3, "line": 3, "variables": { "i": 3, "hasil": 3 }, "note": "i=3 == 3 -> dilewati" },
    { "step": 4, "line": 4, "variables": { "i": 4, "hasil": 7 }, "note": "i=4 != 3 -> hasil = 3 + 4 = 7" }
  ]',
  '{ "prompt": "Berapakah nilai akhir yang dicetak?", "options": ["7", "10", "12", "4"] }',
  '{ "selected": "7" }',
  '[
    { "condition": "selected == 10", "feedback": "Angka 3 dilewati karena syarat if i != 3. Jadi 1 + 2 + 4 = 7." },
    { "condition": "selected == 12", "feedback": "Ingat bahwa range(1, 5) berhenti sebelum 5 (hanya 1, 2, 3, 4)." }
  ]'
);

-- === COURSE: PYTHON | LEVEL 3 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python'),
  3,
  'Struktur Data Dasar',
  'List, pengindeksan, dan metode .append() di Python',
  '{
    "intro": "List di Python adalah struktur data terurut yang dapat diubah (mutable). Elemen baru dapat ditambahkan ke akhir list dengan .append().",
    "syntax_breakdown": [
      { "token": "buah = [\\"apel\\", \\"jeruk\\"]", "label": "Deklarasi List", "explanation": "Membuat list berisi 2 elemen string pada indeks 0 dan 1." },
      { "token": "buah.append(\\"mangga\\")", "label": "Metode .append()", "explanation": "Menambahkan elemen baru ke posisi indeks terakhir." }
    ],
    "code_example": {
      "code": "angka = [2, 4]\\nangka.append(6)\\nprint(angka[2])",
      "output": "6"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Operasi List (Python)',
  'Lengkapi baris ke-2 agar angka 12 ditambahkan ke akhir list nilai.',
  '["nilai = [5, 8]", "___", "print(nilai[2])"]',
  '[
    { "step": 1, "line": 1, "variables": { "nilai": [5, 8] }, "note": "List awal berisi [5, 8]" },
    { "step": 2, "line": 2, "variables": { "nilai": [5, 8, 12] }, "note": "12 ditambahkan ke indeks 2" }
  ]',
  '{ "blank_line": 2, "options": ["nilai.append(12)", "nilai.add(12)", "nilai.push(12)", "nilai[2] = 12"] }',
  '{ "selected": "nilai.append(12)" }',
  '[
    { "condition": "selected == ''nilai[2] = 12''", "feedback": "Mengisi langsung indeks yang belum ada pada list Python akan memicu IndexError." },
    { "condition": "default", "feedback": "Gunakan metode bawaan list Python yaitu .append() untuk menambah elemen." }
  ]'
);

-- === COURSE: PYTHON | LEVEL 4 ===
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python'),
  4,
  'Modularitas & Ujian Akhir',
  'Mendefinisikan fungsi dengan def dan return di Python',
  '{
    "intro": "Fungsi di Python dideklarasikan menggunakan kata kunci def dan mengembalikan hasil pemrosesan menggunakan return.",
    "syntax_breakdown": [
      { "token": "def hitung(x):", "label": "Definisi Fungsi", "explanation": "Membuat fungsi bernama hitung dengan parameter x." },
      { "token": "return x * 2 + 1", "label": "Return Value", "explanation": "Mengembalikan hasil ekspresi ke baris pemanggil fungsi." }
    ],
    "code_example": {
      "code": "def luas_persegi(s):\\n  return s * s\\n\\nhasil = luas_persegi(5)\\nprint(hasil)",
      "output": "25"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python' AND m.level_number = 4),
  'trace_table',
  'Ujian Akhir: Trace Fungsi Berantai (Python)',
  'Lacak nilai variabel a dan hasil saat fungsi f() dipanggil dua kali.',
  '["def f(n):", "  return n + 5", "a = f(3)", "hasil = f(a)", "print(hasil)"]',
  '[
    { "step": 1, "line": 3, "variables": { "a": 8, "hasil": null }, "note": "f(3) mengembalikan 3 + 5 = 8 ke variabel a" },
    { "step": 2, "line": 4, "variables": { "a": 8, "hasil": 13 }, "note": "f(a) = f(8) mengembalikan 8 + 5 = 13 ke hasil" }
  ]',
  '{ "columns": ["step", "line", "a", "hasil"], "editable_rows": [1, 2] }',
  '{ "rows": { "1": { "a": 8, "hasil": null }, "2": { "a": 8, "hasil": 13 } } }',
  '[
    { "condition": "row_2_hasil == 8", "feedback": "Pada baris 4, fungsi f() dipanggil lagi dengan argumen a (8), bukan 3." }
  ]'
);
