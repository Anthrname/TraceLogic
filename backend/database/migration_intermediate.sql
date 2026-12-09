-- ============================================================================
-- MIGRASI & SEED DATA: 5 COURSE TINGKAT INTERMEDIATE (C, C++, PHP, Java, Python)
-- Jalankan file ini di cloud MySQL Anda untuk menambahkan 5 kelas Intermediate
-- lengkap dengan 20 Modul (4 Level x 5 Bahasa) dan 20 Soal Code-Tracing.
-- ============================================================================

USE `tracelogic_db`;

-- 1. Ubah kolom slug agar mendukung slug '-intermediate' dan tambah kolom tier
ALTER TABLE `courses`
  MODIFY COLUMN `slug` VARCHAR(50) NOT NULL;

ALTER TABLE `courses`
  ADD COLUMN `tier` ENUM('basic', 'intermediate') NOT NULL DEFAULT 'basic' AFTER `slug`;

-- 2. Tambah 5 Course Intermediate
INSERT INTO `courses` (`slug`, `tier`, `language_name`, `title`, `description`, `file_name`, `badge_color`) VALUES
(
  'c-intermediate',
  'intermediate',
  'C',
  'Pemrograman C Menengah: Pointer & Rekursi',
  'Kuasai pointer, manipulasi alamat memori, struct, dan penelusuran call stack rekursi di bahasa C.',
  'pointer.c',
  '#1D4ED8'
),
(
  'cpp-intermediate',
  'intermediate',
  'C++',
  'Pemrograman C++ Menengah: OOP & STL',
  'Pelajari referensi lanjutan, class & constructor, container STL (vector/map/stack), serta algoritma pencarian.',
  'oop.cpp',
  '#4338CA'
),
(
  'php-intermediate',
  'intermediate',
  'PHP',
  'Pemrograman PHP Menengah: Array & OOP',
  'Dalami array multidimensi, array_map/filter, OOP PHP ($this), dan alur penanganan error try-catch.',
  'app.php',
  '#6D28D9'
),
(
  'java-intermediate',
  'intermediate',
  'Java',
  'Pemrograman Java Menengah: OOP & Collections',
  'Pahami encapsulation, inheritance & overriding, ArrayList/HashMap, serta alur eksekusi try-catch-finally.',
  'App.java',
  '#C2410C'
),
(
  'python-intermediate',
  'intermediate',
  'Python',
  'Pemrograman Python Menengah: Mutability & Rekursi',
  'Kuasai list comprehension, mutability (reference vs copy), nested dictionary, lambda, dan rekursi Python.',
  'advanced.py',
  '#047857'
);

-- ============================================================================
-- === COURSE: C INTERMEDIATE | LEVEL 1 - 4 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c-intermediate'),
  1,
  'Pointer & Alamat Memori',
  'Operator & (address-of) dan * (dereference) di bahasa C',
  '{
    "intro": "Pointer adalah variabel yang menyimpan alamat memori dari variabel lain. Operator & mengambil alamat, sedangkan * mengakses atau mengubah nilai pada alamat tersebut.",
    "syntax_breakdown": [
      { "token": "int *p = &x;", "label": "Deklarasi Pointer", "explanation": "Pointer p menyimpan alamat memori dari variabel x." },
      { "token": "*p = 20;", "label": "Dereference", "explanation": "Mengubah nilai yang ditunjuk oleh p (yaitu variabel x) menjadi 20." }
    ],
    "code_example": {
      "code": "int x = 5;\\nint *p = &x;\\n*p = *p + 10;\\nprintf(\\"%d\\", x);",
      "output": "15"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c-intermediate' AND m.level_number = 1),
  'trace_table',
  'Trace Perubahan Nilai via Pointer (C)',
  'Lacak nilai variabel x dan *p pada setiap langkah eksekusi.',
  '["int x = 8;", "int *p = &x;", "*p = 12;", "x = x + 3;"]',
  '[
    { "step": 1, "line": 1, "variables": { "x": 8, "*p": null }, "note": "x diinisialisasi 8" },
    { "step": 2, "line": 3, "variables": { "x": 12, "*p": 12 }, "note": "*p = 12 mengubah x menjadi 12" },
    { "step": 3, "line": 4, "variables": { "x": 15, "*p": 15 }, "note": "x + 3 = 15, sehingga *p ikut membaca 15" }
  ]',
  '{ "columns": ["step", "line", "x", "*p"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "x": 12, "*p": 12 }, "3": { "x": 15, "*p": 15 } } }',
  '[
    { "condition": "row_2_x == 8", "feedback": "Karena p menunjuk ke alamat x, mengubah *p = 12 langsung mengubah nilai x menjadi 12." },
    { "condition": "default", "feedback": "x dan *p merujuk ke lokasi memori yang sama." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c-intermediate'),
  2,
  'Pointer & Pass-by-Reference',
  'Mengirim alamat variabel ke fungsi di bahasa C',
  '{
    "intro": "Dengan mengirim alamat (&x) ke parameter pointer (int *n), fungsi di bahasa C dapat memodifikasi variabel asli di pemanggil.",
    "syntax_breakdown": [
      { "token": "void tukar(int *a, int *b)", "label": "Parameter Pointer", "explanation": "Menerima alamat dua variabel int agar nilainya bisa ditukar langsung." }
    ],
    "code_example": {
      "code": "void kali(int *n) { *n *= 3; }\\nint main() {\\n  int v = 4;\\n  kali(&v);\\n  printf(\\"%d\\", v);\\n}",
      "output": "12"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c-intermediate' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Output Swap Pointer (C)',
  'Tentukan output yang dicetak oleh printf() setelah fungsi geser() dijalankan.',
  '["void geser(int *a, int *b) {", "  *a = *a + *b;", "  *b = *a - *b;", "}", "int main() {", "  int x = 3, y = 5;", "  geser(&x, &y);", "  printf(\\"%d %d\\", x, y);", "}"]',
  '[
    { "step": 1, "line": 6, "variables": { "x": 3, "y": 5 }, "note": "x = 3, y = 5" },
    { "step": 2, "line": 2, "variables": { "x": 8, "y": 5 }, "note": "*a (x) menjadi 3 + 5 = 8" },
    { "step": 3, "line": 3, "variables": { "x": 8, "y": 3 }, "note": "*b (y) menjadi 8 - 5 = 3" }
  ]',
  '{ "prompt": "Apa output yang dicetak oleh printf()?", "options": ["8 3", "3 5", "8 5", "5 3"] }',
  '{ "selected": "8 3" }',
  '[
    { "condition": "selected == ''3 5''", "feedback": "geser(&x, &y) mengirim alamat memori, sehingga x dan y asli ikut berubah." },
    { "condition": "default", "feedback": "Baris 2 mengubah x menjadi 8, lalu baris 3 memakai nilai x baru (8 - 5 = 3) untuk y." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c-intermediate'),
  3,
  'Struct & Manipulasi Field',
  'Mengelompokkan data berbeda tipe dalam struct di C',
  '{
    "intro": "Struct memungkinkan penggabungan beberapa variabel bertipe berbeda ke dalam satu tipe data bentukan.",
    "syntax_breakdown": [
      { "token": "struct Mhs { int nim; int nilai; };", "label": "Definisi Struct", "explanation": "Membuat cetakan data Mhs dengan field nim dan nilai." }
    ],
    "code_example": {
      "code": "struct Titik { int x; int y; };\\nstruct Titik t = {2, 5};\\nt.x += t.y;\\nprintf(\\"%d\\", t.x);",
      "output": "7"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c-intermediate' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Akses Field Struct Pointer (C)',
  'Lengkapi baris ke-3 untuk mengakses field skor melalui pointer struct ptr.',
  '["struct Player { int skor; };", "struct Player p = {50};", "struct Player *ptr = &p;", "printf(\\"%d\\", ___);"]',
  '[
    { "step": 1, "line": 2, "variables": { "p.skor": 50 }, "note": "p.skor bernilai 50" },
    { "step": 2, "line": 4, "variables": { "ptr->skor": 50 }, "note": "Operator -> mengakses field melalui pointer struct" }
  ]',
  '{ "blank_line": 4, "options": ["ptr->skor", "ptr.skor", "&ptr.skor", "Player->skor"] }',
  '{ "selected": "ptr->skor" }',
  '[
    { "condition": "selected == ''ptr.skor''", "feedback": "Operator titik (.) hanya untuk variabel struct langsung. Untuk pointer struct di C, gunakan tanda panah (->)." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'c-intermediate'),
  4,
  'Rekursi & Call Stack',
  'Menelusuri pemanggilan fungsi rekursif dan base case di C',
  '{
    "intro": "Fungsi rekursif memanggil dirinya sendiri hingga mencapai kondisi berhenti (base case), lalu mengembalikan nilai secara berurutan dari tumpukan (call stack).",
    "syntax_breakdown": [
      { "token": "if (n <= 1) return 1;", "label": "Base Case", "explanation": "Kondisi penghenti agar rekursi tidak berjalan selamanya." }
    ],
    "code_example": {
      "code": "int fak(int n) {\\n  if (n <= 1) return 1;\\n  return n * fak(n - 1);\\n}\\nprintf(\\"%d\\", fak(3));",
      "output": "6"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'c-intermediate' AND m.level_number = 4),
  'flow_prediction',
  'Ujian Intermediate: Prediksi Rekursi (C)',
  'Tentukan nilai yang dikembalikan oleh pemanggilan fungsi f(4).',
  '["int f(int n) {", "  if (n <= 1) return 1;", "  return n + f(n - 1);", "}", "printf(\\"%d\\", f(4));"]',
  '[
    { "step": 1, "line": 3, "variables": { "n": 4 }, "note": "f(4) = 4 + f(3)" },
    { "step": 2, "line": 3, "variables": { "n": 3 }, "note": "f(3) = 3 + f(2)" },
    { "step": 3, "line": 3, "variables": { "n": 2 }, "note": "f(2) = 2 + f(1)" },
    { "step": 4, "line": 2, "variables": { "n": 1 }, "note": "f(1) = 1 -> total 4+3+2+1 = 10" }
  ]',
  '{ "prompt": "Berapakah nilai f(4) yang dicetak?", "options": ["10", "24", "7", "9"] }',
  '{ "selected": "10" }',
  '[
    { "condition": "selected == 24", "feedback": "Perhatikan operator pada baris 3 adalah penjumlahan (+), bukan perkalian (*)." }
  ]'
);

-- ============================================================================
-- === COURSE: C++ INTERMEDIATE | LEVEL 1 - 4 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp-intermediate'),
  1,
  'Referensi & Function Overloading',
  'Beberapa fungsi bernama sama dengan parameter berbeda di C++',
  '{
    "intro": "C++ mendukung Function Overloading, yaitu mendefinisikan beberapa fungsi dengan nama yang sama selama jumlah atau tipe parameternya berbeda.",
    "syntax_breakdown": [
      { "token": "int tambah(int a, int b)", "label": "Overload 2 Parameter", "explanation": "Dipanggil saat mengirim 2 argumen." },
      { "token": "int tambah(int a, int b, int c)", "label": "Overload 3 Parameter", "explanation": "Dipanggil saat mengirim 3 argumen." }
    ],
    "code_example": {
      "code": "int f(int a) { return a + 1; }\\nint f(int a, int b) { return a + b; }\\nstd::cout << f(3) + f(2, 4);",
      "output": "10"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp-intermediate' AND m.level_number = 1),
  'flow_prediction',
  'Prediksi Function Overloading (C++)',
  'Tentukan output dari pemanggilan fungsi hitung() yang ter-overload berikut.',
  '["int hitung(int x) { return x * 2; }", "int hitung(int x, int y) { return x + y; }", "int main() {", "  int r = hitung(5) + hitung(2, 3);", "  std::cout << r;", "}"]',
  '[
    { "step": 1, "line": 4, "variables": { "hitung(5)": 10 }, "note": "hitung(5) memanggil versi 1 parameter -> 10" },
    { "step": 2, "line": 4, "variables": { "hitung(2,3)": 5, "r": 15 }, "note": "hitung(2,3) memanggil versi 2 parameter -> 5; r = 15" }
  ]',
  '{ "prompt": "Nilai apa yang dicetak oleh std::cout?", "options": ["15", "10", "13", "8"] }',
  '{ "selected": "15" }',
  '[
    { "condition": "default", "feedback": "hitung(5) menghasilkan 10 dan hitung(2, 3) menghasilkan 5, totalnya 15." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp-intermediate'),
  2,
  'Class, Object & Constructor',
  'Inisialisasi properti objek secara otomatis saat dibuat',
  '{
    "intro": "Constructor adalah method khusus di dalam class C++ yang otomatis dijalankan ketika objek dibuat.",
    "syntax_breakdown": [
      { "token": "Counter(int start) { val = start; }", "label": "Constructor", "explanation": "Mengisi nilai awal atribut val saat objek Counter dibuat." }
    ],
    "code_example": {
      "code": "class Box { public: int s; Box(int n) { s = n * 2; } };\\nBox b(4);\\nstd::cout << b.s;",
      "output": "8"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp-intermediate' AND m.level_number = 2),
  'trace_table',
  'Trace Constructor & Method Class (C++)',
  'Lacak nilai atribut b.val pada setiap baris di main().',
  '["class Akun { public: int val; Akun(int v) { val = v; } void add(int n) { val += n; } };", "int main() {", "  Akun a(10);", "  a.add(5);", "  a.add(a.val);", "}"]',
  '[
    { "step": 1, "line": 3, "variables": { "a.val": 10 }, "note": "Constructor mengisi a.val = 10" },
    { "step": 2, "line": 4, "variables": { "a.val": 15 }, "note": "a.add(5) -> 10 + 5 = 15" },
    { "step": 3, "line": 5, "variables": { "a.val": 30 }, "note": "a.add(a.val) -> 15 + 15 = 30" }
  ]',
  '{ "columns": ["step", "line", "a.val"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "a.val": 15 }, "3": { "a.val": 30 } } }',
  '[
    { "condition": "default", "feedback": "Pada baris 5, a.val sudah bernilai 15, sehingga a.add(15) menghasilkan 30." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp-intermediate'),
  3,
  'STL Stack & Map',
  'Struktur data LIFO (std::stack) dan key-value (std::map)',
  '{
    "intro": "std::stack bekerja dengan prinsip LIFO (Last-In First-Out): elemen terakhir yang masuk (push) akan keluar pertama kali (top/pop).",
    "syntax_breakdown": [
      { "token": "st.push(10); st.pop();", "label": "Operasi Stack", "explanation": "push menaruh elemen di puncak, pop menghapus elemen teratas." }
    ],
    "code_example": {
      "code": "std::stack<int> s;\\ns.push(5); s.push(9); s.pop();\\nstd::cout << s.top();",
      "output": "5"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp-intermediate' AND m.level_number = 3),
  'flow_prediction',
  'Prediksi Puncak Stack STL (C++)',
  'Tentukan nilai yang dicetak oleh s.top() setelah operasi push dan pop.',
  '["std::stack<int> s;", "s.push(2);", "s.push(4);", "s.push(6);", "s.pop();", "std::cout << s.top();"]',
  '[
    { "step": 1, "line": 4, "variables": { "stack": [2, 4, 6] }, "note": "Isi stack dari bawah ke atas: 2, 4, 6" },
    { "step": 2, "line": 5, "variables": { "stack": [2, 4] }, "note": "s.pop() mengeluarkan 6 (elemen teratas)" }
  ]',
  '{ "prompt": "Nilai apa yang dicetak oleh s.top()?", "options": ["4", "6", "2", "0"] }',
  '{ "selected": "4" }',
  '[
    { "condition": "selected == 2", "feedback": "Stack menggunakan prinsip LIFO (Last-In First-Out), bukan FIFO. Elemen teratas setelah 6 di-pop adalah 4." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'cpp-intermediate'),
  4,
  'Algoritma Binary Search',
  'Menelusuri batas left, right, dan mid pada pencarian biner',
  '{
    "intro": "Binary search mencari target pada array terurut dengan membagi rentang pencarian menjadi dua bagian di setiap langkah.",
    "syntax_breakdown": [
      { "token": "int mid = (l + r) / 2;", "label": "Titik Tengah", "explanation": "Menentukan indeks tengah yang diperiksa pada iterasi saat ini." }
    ],
    "code_example": {
      "code": "int l = 0, r = 4;\\nint mid = (l + r) / 2;\\nstd::cout << mid;",
      "output": "2"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'cpp-intermediate' AND m.level_number = 4),
  'trace_table',
  'Ujian Intermediate: Trace Binary Search (C++)',
  'Lacak nilai variabel l, r, dan mid pada pencarian angka 7 di array {1, 3, 5, 7, 9}.',
  '["int arr[] = {1, 3, 5, 7, 9};", "int l = 0, r = 4, target = 7;", "int mid = (l + r) / 2;", "if (arr[mid] < target) l = mid + 1;", "mid = (l + r) / 2;"]',
  '[
    { "step": 1, "line": 3, "variables": { "l": 0, "r": 4, "mid": 2 }, "note": "mid = (0+4)/2 = 2, arr[2] = 5 < 7" },
    { "step": 2, "line": 4, "variables": { "l": 3, "r": 4, "mid": 2 }, "note": "l geser ke mid + 1 = 3" },
    { "step": 3, "line": 5, "variables": { "l": 3, "r": 4, "mid": 3 }, "note": "mid baru = (3+4)/2 = 3 (pembagian bulat)" }
  ]',
  '{ "columns": ["step", "line", "l", "mid"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "l": 3, "mid": 2 }, "3": { "l": 3, "mid": 3 } } }',
  '[
    { "condition": "default", "feedback": "Pembagian integer (3 + 4) / 2 di C++ dibulatkan ke bawah menjadi 3." }
  ]'
);

-- ============================================================================
-- === COURSE: PHP INTERMEDIATE | LEVEL 1 - 4 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php-intermediate'),
  1,
  'Array Multidimensi',
  'Menyimpan dan mengakses daftar objek asosiatif bersarang di PHP',
  '{
    "intro": "Array multidimensi sering dipakai untuk merepresentasikan baris data dari database, misalnya daftar siswa.",
    "syntax_breakdown": [
      { "token": "$kelas[0][\\"nama\\"]", "label": "Akses Bersarang", "explanation": "Mengambil key nama dari elemen indeks ke-0." }
    ],
    "code_example": {
      "code": "$kelas = [[\\"nama\\" => \\"Adi\\", \\"nilai\\" => 90]];\\necho $kelas[0][\\"nilai\\"];",
      "output": "90"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php-intermediate' AND m.level_number = 1),
  'code_completion',
  'Lengkapi Akses Array Multidimensi (PHP)',
  'Lengkapi baris ke-2 agar mencetak angka 88 (nilai milik Budi).',
  '["$siswa = [[\\"nama\\" => \\"Ani\\", \\"nilai\\" => 75], [\\"nama\\" => \\"Budi\\", \\"nilai\\" => 88]];", "echo ___;"]',
  '[
    { "step": 1, "line": 1, "variables": { "index_0": "Ani", "index_1": "Budi" }, "note": "Budi berada pada indeks 1" },
    { "step": 2, "line": 2, "variables": { "output": 88 }, "note": "$siswa[1][\\"nilai\\"] bernilai 88" }
  ]',
  '{ "blank_line": 2, "options": ["$siswa[1][\\"nilai\\"]", "$siswa[0][\\"nilai\\"]", "$siswa[\\"Budi\\"][\\"nilai\\"]", "$siswa[2][\\"nilai\\"]"] }',
  '{ "selected": "$siswa[1][\\"nilai\\"]" }',
  '[
    { "condition": "default", "feedback": "Budi adalah elemen kedua sehingga berada di indeks 1." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php-intermediate'),
  2,
  'array_map & array_filter',
  'Transformasi dan penyaringan array secara fungsional di PHP',
  '{
    "intro": "Fungsi array_map() menerapkan callback ke setiap elemen array, sedangkan array_filter() hanya mempertahankan elemen yang memenuhi syarat.",
    "syntax_breakdown": [
      { "token": "array_map(fn($x) => $x * 2, $arr)", "label": "Arrow Function", "explanation": "Mengalikan setiap elemen array $arr dengan 2." }
    ],
    "code_example": {
      "code": "$a = [1, 2, 3];\\n$b = array_map(fn($n) => $n + 10, $a);\\necho $b[1];",
      "output": "12"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php-intermediate' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Output array_map (PHP)',
  'Tentukan nilai elemen yang dicetak oleh echo $hasil[2].',
  '["$angka = [2, 4, 6];", "$hasil = array_map(fn($x) => $x * 2 + 1, $angka);", "echo $hasil[2];"]',
  '[
    { "step": 1, "line": 2, "variables": { "$hasil": [5, 9, 13] }, "note": "6 * 2 + 1 = 13 pada indeks 2" }
  ]',
  '{ "prompt": "Berapakah nilai $hasil[2]?", "options": ["13", "9", "12", "5"] }',
  '{ "selected": "13" }',
  '[
    { "condition": "selected == 9", "feedback": "Indeks 2 merujuk ke elemen ke-3 (6), bukan elemen ke-2 (4)." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php-intermediate'),
  3,
  'OOP PHP & $this',
  'Membuat class, properti, dan method menggunakan $this di PHP',
  '{
    "intro": "Di dalam class PHP, kata kunci $this digunakan untuk mengakses properti atau method milik objek yang sedang aktif.",
    "syntax_breakdown": [
      { "token": "$this->saldo += $n;", "label": "Referensi $this", "explanation": "Menambah properti saldo milik objek ini sebesar $n." }
    ],
    "code_example": {
      "code": "class Dompet { public $saldo = 10; function isi($n) { $this->saldo += $n; } }\\n$d = new Dompet(); $d->isi(5); echo $d->saldo;",
      "output": "15"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php-intermediate' AND m.level_number = 3),
  'trace_table',
  'Trace Properti Objek OOP (PHP)',
  'Lacak nilai $d->saldo pada setiap pemanggilan method.',
  '["$d = new Dompet(); // saldo awal = 20", "$d->isi(10);", "$d->tarik(5);", "echo $d->saldo;"]',
  '[
    { "step": 1, "line": 1, "variables": { "saldo": 20 }, "note": "Saldo awal = 20" },
    { "step": 2, "line": 2, "variables": { "saldo": 30 }, "note": "isi(10) -> 20 + 10 = 30" },
    { "step": 3, "line": 3, "variables": { "saldo": 25 }, "note": "tarik(5) -> 30 - 5 = 25" }
  ]',
  '{ "columns": ["step", "line", "saldo"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "saldo": 30 }, "3": { "saldo": 25 } } }',
  '[
    { "condition": "default", "feedback": "Ikuti perubahan $this->saldo berurutan dari 20 -> +10 -> -5." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'php-intermediate'),
  4,
  'Exception Handling try-catch',
  'Menangani error terstruktur dengan throw dan try-catch di PHP',
  '{
    "intro": "Saat throw Exception dijalankan di dalam blok try, baris setelah throw di blok try langsung dilewati dan eksekusi melompat ke blok catch.",
    "syntax_breakdown": [
      { "token": "throw new Exception(\\"Error\\");", "label": "Lempar Error", "explanation": "Menghentikan blok try dan langsung masuk ke catch." }
    ],
    "code_example": {
      "code": "try {\\n  throw new Exception(\\"Gagal\\");\\n  echo \\"Aman\\";\\n} catch (Exception $e) {\\n  echo $e->getMessage();\\n}",
      "output": "Gagal"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'php-intermediate' AND m.level_number = 4),
  'flow_prediction',
  'Ujian Intermediate: Alur try-catch (PHP)',
  'Tentukan output yang dicetak oleh kode penanganan error PHP berikut.',
  '["$status = \\"OK\\";", "try {", "  $status = \\"Proses\\";", "  throw new Exception(\\"Batal\\");", "  $status = \\"Selesai\\";", "} catch (Exception $e) {", "  echo $status;", "}"]',
  '[
    { "step": 1, "line": 3, "variables": { "$status": "Proses" }, "note": "$status diubah menjadi Proses" },
    { "step": 2, "line": 4, "variables": { "$status": "Proses" }, "note": "Exception dilempar, baris 5 dilewati!" },
    { "step": 3, "line": 7, "variables": { "$status": "Proses" }, "note": "catch mencetak Proses" }
  ]',
  '{ "prompt": "Teks apa yang dicetak oleh echo $status?", "options": ["Proses", "Selesai", "OK", "Batal"] }',
  '{ "selected": "Proses" }',
  '[
    { "condition": "selected == ''Selesai''", "feedback": "Baris 5 tidak pernah dijalankan karena eksekusi langsung melompat ke catch saat baris 4 melempar Exception." }
  ]'
);

-- ============================================================================
-- === COURSE: JAVA INTERMEDIATE | LEVEL 1 - 4 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java-intermediate'),
  1,
  'OOP Encapsulation & Getter/Setter',
  'Melindungi atribut private menggunakan method getter dan setter',
  '{
    "intro": "Encapsulation menyembunyikan field dengan modifier private dan menyediakan method public (getter/setter) untuk mengontrol perubahan nilainya.",
    "syntax_breakdown": [
      { "token": "private int umur;", "label": "Atribut Private", "explanation": "Tidak dapat diakses langsung dari luar class." }
    ],
    "code_example": {
      "code": "mhs.setNilai(85);\\nSystem.out.println(mhs.getNilai());",
      "output": "85"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java-intermediate' AND m.level_number = 1),
  'flow_prediction',
  'Prediksi Validasi Setter (Java)',
  'Tentukan nilai akhir getSkor() jika setter menolak angka negatif.',
  '["void setSkor(int s) { if (s >= 0) this.skor = s; }", "Player p = new Player(); // skor awal = 10", "p.setSkor(25);", "p.setSkor(-5);", "System.out.println(p.getSkor());"]',
  '[
    { "step": 1, "line": 3, "variables": { "skor": 25 }, "note": "25 >= 0 valid, skor menjadi 25" },
    { "step": 2, "line": 4, "variables": { "skor": 25 }, "note": "-5 < 0 ditolak, skor tetap 25" }
  ]',
  '{ "prompt": "Apa output dari p.getSkor()?", "options": ["25", "-5", "10", "0"] }',
  '{ "selected": "25" }',
  '[
    { "condition": "selected == -5", "feedback": "Perhatikan kondisi if (s >= 0) di dalam setter; angka -5 ditolak sehingga skor tetap 25." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java-intermediate'),
  2,
  'Inheritance & Method Overriding',
  'Pewarisan class (extends) dan penimpaan method di Java',
  '{
    "intro": "Subclass dapat mewarisi method dari superclass menggunakan extends dan mengubah perilakunya melalui overriding.",
    "syntax_breakdown": [
      { "token": "class Kucing extends Hewan", "label": "Pewarisan", "explanation": "Kucing mewarisi seluruh atribut dan method non-private milik Hewan." }
    ],
    "code_example": {
      "code": "Hewan h = new Kucing();\\nh.suara(); // memanggil method milik Kucing",
      "output": "Meow"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java-intermediate' AND m.level_number = 2),
  'flow_prediction',
  'Prediksi Polymorphism Overriding (Java)',
  'Tentukan output yang dicetak oleh variabel bertipe parent yang menunjuk ke objek child.',
  '["class A { int hitung() { return 10; } }", "class B extends A { int hitung() { return super.hitung() + 5; } }", "A obj = new B();", "System.out.println(obj.hitung());"]',
  '[
    { "step": 1, "line": 3, "variables": { "obj": "instance of B" }, "note": "Objek asli di memori adalah B" },
    { "step": 2, "line": 4, "variables": { "super.hitung()": 10, "result": 15 }, "note": "B.hitung() memanggil super.hitung() (10) + 5 = 15" }
  ]',
  '{ "prompt": "Berapa output obj.hitung()?", "options": ["15", "10", "5", "20"] }',
  '{ "selected": "15" }',
  '[
    { "condition": "selected == 10", "feedback": "Pada runtime polymorphism Java, method yang dijalankan mengikuti tipe objek aslinya (new B()), bukan tipe referensinya (A)." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java-intermediate'),
  3,
  'Collections: ArrayList & HashMap',
  'Daftar dinamis ArrayList<T> di Java',
  '{
    "intro": "ArrayList adalah array dinamis di paket java.util yang menyediakan method .add(), .get(), .remove(), dan .size().",
    "syntax_breakdown": [
      { "token": "list.add(\\"Java\\");", "label": "Tambah Elemen", "explanation": "Menambahkan elemen ke akhir ArrayList." }
    ],
    "code_example": {
      "code": "ArrayList<Integer> list = new ArrayList<>();\\nlist.add(10); list.add(20); list.remove(0);\\nSystem.out.println(list.get(0));",
      "output": "20"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java-intermediate' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Method ArrayList (Java)',
  'Lengkapi baris ke-3 untuk mengambil jumlah elemen yang tersisa di ArrayList.',
  '["ArrayList<String> kota = new ArrayList<>();", "kota.add(\\"Bandung\\"); kota.add(\\"Jakarta\\");", "System.out.println(___);"]',
  '[
    { "step": 1, "line": 2, "variables": { "kota": ["Bandung", "Jakarta"] }, "note": "Ada 2 elemen di ArrayList" },
    { "step": 2, "line": 3, "variables": { "output": 2 }, "note": "kota.size() mengembalikan 2" }
  ]',
  '{ "blank_line": 3, "options": ["kota.size()", "kota.length", "kota.count()", "kota.len()"] }',
  '{ "selected": "kota.size()" }',
  '[
    { "condition": "selected == ''kota.length''", "feedback": "Properti .length digunakan untuk array biasa; untuk ArrayList di Java, gunakan method .size()." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'java-intermediate'),
  4,
  'Alur try-catch-finally',
  'Blok finally yang selalu dijalankan pada Exception Handling Java',
  '{
    "intro": "Di Java, blok finally akan selalu dieksekusi setelah try/catch selesai, baik terjadi exception maupun tidak.",
    "syntax_breakdown": [
      { "token": "finally { x += 1; }", "label": "Blok Finally", "explanation": "Selalu dijalankan di akhir penanganan error." }
    ],
    "code_example": {
      "code": "int x = 1;\\ntry { x = 10 / 0; }\\ncatch (Exception e) { x = 5; }\\nfinally { x += 2; }\\nSystem.out.println(x);",
      "output": "7"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'java-intermediate' AND m.level_number = 4),
  'trace_table',
  'Ujian Intermediate: Trace try-catch-finally (Java)',
  'Lacak perubahan nilai variabel x pada blok try, catch, dan finally.',
  '["int x = 2;", "try { x = 4; int y = x / 0; }", "catch (ArithmeticException e) { x = x + 6; }", "finally { x = x * 2; }"]',
  '[
    { "step": 1, "line": 2, "variables": { "x": 4 }, "note": "x menjadi 4 lalu terjadi pembagian nol" },
    { "step": 2, "line": 3, "variables": { "x": 10 }, "note": "Masuk catch: x = 4 + 6 = 10" },
    { "step": 3, "line": 4, "variables": { "x": 20 }, "note": "finally selalu jalan: x = 10 * 2 = 20" }
  ]',
  '{ "columns": ["step", "line", "x"], "editable_rows": [2, 3] }',
  '{ "rows": { "2": { "x": 10 }, "3": { "x": 20 } } }',
  '[
    { "condition": "row_3_x == 10", "feedback": "Blok finally selalu dijalankan setelah catch, sehingga x masih dikalikan 2 menjadi 20." }
  ]'
);

-- ============================================================================
-- === COURSE: PYTHON INTERMEDIATE | LEVEL 1 - 4 ===
-- ============================================================================
INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python-intermediate'),
  1,
  'List Slicing & Comprehension',
  'Memotong list [start:stop:step] dan membuat list secara ringkas',
  '{
    "intro": "List slicing [a:b] mengambil elemen dari indeks a hingga b-1, sedangkan list comprehension membentuk list baru dalam satu baris ekspresi.",
    "syntax_breakdown": [
      { "token": "[x * 2 for x in range(3)]", "label": "List Comprehension", "explanation": "Menghasilkan [0, 2, 4]." }
    ],
    "code_example": {
      "code": "nums = [10, 20, 30, 40]\\nprint(nums[1:3])",
      "output": "[20, 30]"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python-intermediate' AND m.level_number = 1),
  'flow_prediction',
  'Prediksi List Comprehension (Python)',
  'Tentukan output dari list comprehension dengan kondisi if berikut.',
  '["data = [1, 2, 3, 4, 5]", "hasil = [x * 10 for x in data if x % 2 == 1]", "print(hasil[1])"]',
  '[
    { "step": 1, "line": 2, "variables": { "hasil": [10, 30, 50] }, "note": "Angka ganjil (1, 3, 5) dikali 10 -> [10, 30, 50]" },
    { "step": 2, "line": 3, "variables": { "hasil[1]": 30 }, "note": "Indeks 1 adalah 30" }
  ]',
  '{ "prompt": "Angka apa yang dicetak oleh print(hasil[1])?", "options": ["30", "20", "10", "50"] }',
  '{ "selected": "30" }',
  '[
    { "condition": "selected == 20", "feedback": "Syarat if x % 2 == 1 menyaring hanya angka ganjil (1, 3, 5)." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python-intermediate'),
  2,
  'Mutability: Reference vs Copy',
  'Perbedaan aliasing (b = a) dan salinan (b = a.copy()) di Python',
  '{
    "intro": "Pada list Python, menulis b = a membuat kedua variabel menunjuk ke objek list yang sama di memori. Gunakan .copy() untuk membuat salinan terpisah.",
    "syntax_breakdown": [
      { "token": "b = a", "label": "Aliasing (Referensi Sama)", "explanation": "Mengubah b ikut mengubah isi a." },
      { "token": "c = a.copy()", "label": "Shallow Copy", "explanation": "Membuat objek list baru yang terpisah." }
    ],
    "code_example": {
      "code": "a = [1, 2]\\nb = a\\nb.append(3)\\nprint(len(a))",
      "output": "3"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python-intermediate' AND m.level_number = 2),
  'trace_table',
  'Trace Aliasing List Python',
  'Lacak panjang (len) list a dan c setelah modifikasi pada b dan c.',
  '["a = [10, 20]", "b = a", "c = a.copy()", "b.append(30)", "c.append(40)"]',
  '[
    { "step": 1, "line": 4, "variables": { "len(a)": 3, "len(c)": 2 }, "note": "b adalah alias a, sehingga a ikut bertambah menjadi [10,20,30]" },
    { "step": 2, "line": 5, "variables": { "len(a)": 3, "len(c)": 3 }, "note": "c adalah copy terpisah, hanya c yang bertambah 40" }
  ]',
  '{ "columns": ["step", "line", "len(a)", "len(c)"], "editable_rows": [1, 2] }',
  '{ "rows": { "1": { "len(a)": 3, "len(c)": 2 }, "2": { "len(a)": 3, "len(c)": 3 } } }',
  '[
    { "condition": "default", "feedback": "b = a berbagi memori yang sama, sedangkan c = a.copy() berdiri sendiri." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python-intermediate'),
  3,
  'Nested Dictionary & Set',
  'Mengelola struktur key-value bersarang dan himpunan unik (set)',
  '{
    "intro": "Dictionary bersarang cocok untuk data JSON bertingkat, sedangkan set otomatis menghapus nilai duplikat.",
    "syntax_breakdown": [
      { "token": "len(set([1, 1, 2]))", "label": "Himpunan Unik", "explanation": "Menghapus duplikat sehingga menyisakan {1, 2} berukuran 2." }
    ],
    "code_example": {
      "code": "unik = set([3, 3, 5, 7])\\nprint(len(unik))",
      "output": "3"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python-intermediate' AND m.level_number = 3),
  'code_completion',
  'Lengkapi Akses Nested Dictionary (Python)',
  'Lengkapi baris ke-2 untuk mengambil nilai 95 milik "python" dari dictionary bersarang.',
  '["skor = {\\"andi\\": {\\"c\\": 80, \\"python\\": 95}}", "print(___)"]',
  '[
    { "step": 1, "line": 1, "variables": { "skor": { "andi": { "c": 80, "python": 95 } } }, "note": "Dictionary bersarang dibuat" },
    { "step": 2, "line": 2, "variables": { "output": 95 }, "note": "skor[\\"andi\\"][\\"python\\"] = 95" }
  ]',
  '{ "blank_line": 2, "options": ["skor[\\"andi\\"][\\"python\\"]", "skor[\\"python\\"]", "skor.andi.python", "skor[0][1]"] }',
  '{ "selected": "skor[\\"andi\\"][\\"python\\"]" }',
  '[
    { "condition": "default", "feedback": "Akses key luar (\\"andi\\") terlebih dahulu, baru key dalam (\\"python\\")." }
  ]'
);

INSERT INTO `modules` (`course_id`, `level_number`, `title`, `subtitle`, `lesson_content`) VALUES
(
  (SELECT id FROM `courses` WHERE `slug` = 'python-intermediate'),
  4,
  'Lambda & Rekursi Python',
  'Fungsi anonim lambda dan penelusuran fungsi rekursif di Python',
  '{
    "intro": "Lambda adalah fungsi ringkas satu baris, sedangkan rekursi memecah masalah menjadi sub-masalah identik yang lebih kecil.",
    "syntax_breakdown": [
      { "token": "kali = lambda x, y: x * y", "label": "Fungsi Lambda", "explanation": "Fungsi anonim yang mengembalikan hasil x * y." }
    ],
    "code_example": {
      "code": "ganda = lambda n: n * 2\\nprint(ganda(6))",
      "output": "12"
    }
  }'
);

INSERT INTO `questions` (`module_id`, `question_type`, `title`, `instruction`, `code_lines`, `execution_steps`, `question_config`, `expected_answer`, `diagnostic_rules`) VALUES
(
  (SELECT m.id FROM `modules` m JOIN `courses` c ON m.course_id = c.id WHERE c.slug = 'python-intermediate' AND m.level_number = 4),
  'flow_prediction',
  'Ujian Intermediate: Lambda & Rekursi (Python)',
  'Tentukan output akhir yang dicetak oleh print(proses(3)).',
  '["tambah = lambda x: x + 2", "def proses(n):", "  if n <= 1: return 1", "  return tambah(n) + proses(n - 1)", "print(proses(3))"]',
  '[
    { "step": 1, "line": 4, "variables": { "n": 3, "tambah(3)": 5 }, "note": "proses(3) = 5 + proses(2)" },
    { "step": 2, "line": 4, "variables": { "n": 2, "tambah(2)": 4 }, "note": "proses(2) = 4 + proses(1)" },
    { "step": 3, "line": 3, "variables": { "n": 1 }, "note": "proses(1) = 1 -> total 5 + 4 + 1 = 10" }
  ]',
  '{ "prompt": "Berapakah nilai yang dicetak oleh print(proses(3))?", "options": ["10", "6", "9", "12"] }',
  '{ "selected": "10" }',
  '[
    { "condition": "default", "feedback": "tambah(3)=5, tambah(2)=4, dan proses(1)=1, sehingga 5 + 4 + 1 = 10." }
  ]'
);
