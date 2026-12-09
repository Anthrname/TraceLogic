-- ============================================================================
-- QUERY TAMBAHAN: SOAL LEVEL 3 & 4 UNTUK C++, PHP, DAN JAVA
-- Jalankan file ini di cloud MySQL Anda jika database sudah terisi sebelumnya.
-- ============================================================================

USE `tracelogic_db`;

-- C++ Level 3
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

-- C++ Level 4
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

-- PHP Level 3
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

-- PHP Level 4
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

-- Java Level 3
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

-- Java Level 4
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
