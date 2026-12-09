import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react';

// [LOKASI EDIT: Warna & Teks Notifikasi Diagnostik]
// Aksen garis kiri: #059669 untuk lulus, #D97706 untuk koreksi
export default function DiagnosticBanner({
  result,
  failedAttempts = 0,
  executionSteps = [],
  hasNextLevel = false,
  onNextLevel,
}) {
  const [showStepsGuide, setShowStepsGuide] = useState(false);

  if (!result) return null;

  const isCorrect = Boolean(result.isCorrect);

  return (
    <div
      role="status"
      className={`rounded-2xl border border-[#E2E8F0] border-l-4 bg-[#FFFFFF] p-4 shadow-sm ${
        isCorrect ? 'border-l-[#059669]' : 'border-l-[#D97706]'
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          {isCorrect ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
          ) : (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
          )}

          <div>
            <h4
              className={`text-xs font-bold uppercase tracking-wide ${
                isCorrect ? 'text-[#059669]' : 'text-[#D97706]'
              }`}
            >
              {isCorrect
                ? 'Lulus Evaluasi Code-Tracing'
                : 'Catatan Diagnostik & Koreksi'}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">
              {result.feedbackMessage}
            </p>
          </div>
        </div>

        {/* Tombol Lanjut ke Level Berikutnya saat Lulus */}
        {isCorrect && hasNextLevel && onNextLevel && (
          <button
            type="button"
            onClick={onNextLevel}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <span>Lanjut ke Level Berikutnya</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Tombol Bantuan Bertahap setelah 3x percobaan salah */}
        {!isCorrect && failedAttempts >= 3 && executionSteps.length > 0 && (
          <button
            type="button"
            onClick={() => setShowStepsGuide((prev) => !prev)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] border border-[#D97706]/40 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-[#D97706] transition hover:bg-amber-100"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>
              {showStepsGuide
                ? 'Sembunyikan Penjelasan'
                : 'Lihat Penjelasan Langkah'}
            </span>
          </button>
        )}
      </div>

      {/* Penjelasan Langkah demi Langkah (Bantuan setelah 3x salah) */}
      {!isCorrect && showStepsGuide && executionSteps.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <p className="mb-2 text-xs font-bold text-[#0F172A]">
            Panduan Alur Eksekusi:
          </p>
          <ol className="space-y-1.5 text-xs text-[#475569]">
            {executionSteps.map((st, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono font-bold text-[#2563EB]">
                  #{st.step} (Baris {st.line})
                </span>
                <span>{st.note}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
