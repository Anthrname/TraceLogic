/**
 * Mengubah nilai JSON string menjadi objek/array JS bila diperlukan.
 */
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

// [LOKASI EDIT: Toleransi Pencocokan Jawaban]
// Mengatur normalisasi nilai saat membandingkan jawaban user dengan kunci jawaban:
// - Angka & string angka dianggap sama (misal "7" == 7)
// - Spasi berlebih di awal/akhir teks diabaikan (.trim())
// - null, undefined, dan "" dianggap kosong yang setara untuk sel trace_table
function normalizeScalar(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value).trim();
}

/**
 * Mencocokkan jawaban untuk tipe soal 'trace_table'.
 * Mendukung struktur { rows: { "2": { a: 5, b: 7 } } } atau langsung { "2": { a: 5, b: 7 } }.
 */
function evaluateTraceTable(submittedAnswer, expectedAnswer) {
  const expectedRows = expectedAnswer?.rows || expectedAnswer || {};
  const submittedRows = submittedAnswer?.rows || submittedAnswer || {};

  const rowKeys = Object.keys(expectedRows);
  if (rowKeys.length === 0) return false;

  for (const rowKey of rowKeys) {
    const expectedCols = expectedRows[rowKey] || {};
    const submittedCols = submittedRows[rowKey] || {};

    for (const colKey of Object.keys(expectedCols)) {
      const expectedVal = normalizeScalar(expectedCols[colKey]);
      const submittedVal = normalizeScalar(submittedCols[colKey]);

      if (expectedVal !== submittedVal) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Mencocokkan jawaban untuk tipe soal 'code_completion' dan 'flow_prediction'.
 * Mendukung struktur { selected: "..." } atau string/angka langsung.
 */
function evaluateSelectionQuestion(submittedAnswer, expectedAnswer) {
  const expectedSelected =
    expectedAnswer && typeof expectedAnswer === 'object' && 'selected' in expectedAnswer
      ? expectedAnswer.selected
      : expectedAnswer;

  const submittedSelected =
    submittedAnswer && typeof submittedAnswer === 'object' && 'selected' in submittedAnswer
      ? submittedAnswer.selected
      : submittedAnswer;

  return normalizeScalar(submittedSelected) === normalizeScalar(expectedSelected);
}

/**
 * Mengevaluasi kondisi sederhana pada diagnostic_rules tanpa menggunakan eval().
 * Contoh format condition:
 * - "selected == 10" atau "selected == 'i <= 3'"
 * - "row_3_a == 10"
 * - "default"
 */
function matchesDiagnosticCondition(condition, submittedAnswer) {
  if (!condition || typeof condition !== 'string') return false;
  const trimmed = condition.trim();
  if (trimmed === 'default') return false;

  const match = trimmed.match(/^([a-zA-Z0-9_]+)\s*==\s*(.+)$/);
  if (!match) return false;

  const [, lhs, rawRhs] = match;
  const rhs = rawRhs.trim().replace(/^['"]|['"]$/g, '');

  if (lhs === 'selected') {
    const submittedSelected =
      submittedAnswer && typeof submittedAnswer === 'object' && 'selected' in submittedAnswer
        ? submittedAnswer.selected
        : submittedAnswer;
    return normalizeScalar(submittedSelected) === normalizeScalar(rhs);
  }

  const rowMatch = lhs.match(/^row_([^_]+)_(.+)$/);
  if (rowMatch) {
    const [, rowKey, varName] = rowMatch;
    const submittedRows = submittedAnswer?.rows || submittedAnswer || {};
    const actualVal = submittedRows[rowKey]?.[varName];
    return normalizeScalar(actualVal) === normalizeScalar(rhs);
  }

  return false;
}

/**
 * Memilih pesan feedback diagnostik yang paling relevan saat jawaban salah.
 */
function pickDiagnosticFeedback(diagnosticRules, submittedAnswer) {
  const rules = Array.isArray(diagnosticRules) ? diagnosticRules : [];

  for (const rule of rules) {
    if (matchesDiagnosticCondition(rule.condition, submittedAnswer)) {
      return rule.feedback;
    }
  }

  const defaultRule = rules.find(
    (rule) => typeof rule.condition === 'string' && rule.condition.trim() === 'default'
  );
  if (defaultRule?.feedback) {
    return defaultRule.feedback;
  }

  // [LOKASI EDIT: Pesan Diagnostik Default]
  return 'Jawaban belum tepat. Periksa kembali alur eksekusi baris demi baris dan nilai variabel pada setiap langkah.';
}

/**
 * Fungsi utama evaluasi jawaban untuk semua tipe soal dan bahasa pemrograman.
 * @returns {{ isCorrect: boolean, feedbackMessage: string }}
 */
function evaluateAnswer({ questionType, submittedAnswer, expectedAnswer, diagnosticRules }) {
  const parsedSubmitted = parseJsonIfNeeded(submittedAnswer);
  const parsedExpected = parseJsonIfNeeded(expectedAnswer);
  const parsedRules = parseJsonIfNeeded(diagnosticRules);

  let isCorrect = false;

  if (questionType === 'trace_table') {
    isCorrect = evaluateTraceTable(parsedSubmitted, parsedExpected);
  } else if (questionType === 'code_completion' || questionType === 'flow_prediction') {
    isCorrect = evaluateSelectionQuestion(parsedSubmitted, parsedExpected);
  } else {
    throw new Error(`Tipe soal tidak dikenali: ${questionType}`);
  }

  if (isCorrect) {
    return {
      isCorrect: true,
      feedbackMessage: 'Benar! Alur eksekusi dan jawaban Anda sudah tepat.',
    };
  }

  return {
    isCorrect: false,
    feedbackMessage: pickDiagnosticFeedback(parsedRules, parsedSubmitted),
  };
}

module.exports = {
  evaluateAnswer,
};
