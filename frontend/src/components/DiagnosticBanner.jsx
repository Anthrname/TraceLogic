import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react';

// [LOKASI EDIT: Warna & Teks Notifikasi Diagnostik + Hint Bertahap 3 Tahap]
// Aksen garis kiri: #059669 untuk lulus, #D97706 untuk koreksi
export default function DiagnosticBanner({
  result,
  failedAttempts = 0,
  executionSteps = [],
  hasNextLevel = false,
  onNextLevel,
}) {
  const [showStepsGuide, setShowStepsGuide] = useState(false);

  useEffect(() => {
    if (failedAttempts === 0 || result?.isCorrect) {
      setShowStepsGuide(false);
    }
  }, [failedAttempts, result?.isCorrect]);

  if (!result) return null;

  const isCorrect = Boolean(result.isCorrect);
  const hintStage =
    failedAttempts >= 3 ? 3 : failedAttempts === 2 ? 2 : failedAttempts === 1 ? 1 : 0;

  const visibleSteps =
    hintStage === 3
      ? executionSteps
      : hintStage === 2
      ? executionSteps.slice(0, Math.max(1, Math.ceil(executionSteps.length / 2)))
      : executionSteps.slice(0, 1);

  const hintButtonLabel =
    hintStage === 1
      ? 'Petunjuk Tahap 1/3'
      : hintStage === 2
      ? 'Petunjuk Tahap 2/3'
      : 'Panduan Lengkap (3/3)';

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
            <div className="flex flex-wrap items-center gap-2">
              <h4
                className={`text-xs font-bold uppercase tracking-wide ${
                  isCorrect ? 'text-[#059669]' : 'text-[#D97706]'
                }`}
              >
                {isCorrect
                  ? 'Lulus Evaluasi Code-Tracing'
                  : 'Catatan Diagnostik & Koreksi'}
              </h4>
              {!isCorrect && hintStage > 0 && (
                <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-[#D97706]">
                  Percobaan salah: {failedAttempts}x
                </span>
              )}
            </div>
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

        {/* Tombol Hint Bertahap (Tahap 1 -> 2 -> 3) */}
        {!isCorrect && hintStage > 0 && executionSteps.length > 0 && (
          <button
            type="button"
            onClick={() => setShowStepsGuide((prev) => !prev)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] border border-[#D97706]/40 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-[#D97706] transition hover:bg-amber-100"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>
              {showStepsGuide ? 'Sembunyikan Petunjuk' : hintButtonLabel}
            </span>
          </button>
        )}
      </div>

      {/* Konten Hint Bertahap */}
      {!isCorrect && showStepsGuide && executionSteps.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#0F172A]">
              {hintStage === 1
                ? 'Petunjuk Fokus Awal (Tahap 1/3)'
                : hintStage === 2
                ? 'Petunjuk Alur Awal (Tahap 2/3)'
                : 'Panduan Alur Eksekusi Lengkap (Tahap 3/3)'}
            </p>
            <span className="text-[11px] font-medium text-[#64748B]">
              {hintStage < 3
                ? 'Salah lagi akan membuka tahap berikutnya'
                : 'Semua langkah terbuka'}
            </span>
          </div>

          {hintStage === 1 ? (
            <p className="text-xs leading-relaxed text-[#475569]">
              Mulai perhatikan eksekusi dari{' '}
              <span className="font-mono font-bold text-[#2563EB]">
                Baris {visibleSteps[0]?.line || 1}
              </span>
              :{' '}
              {visibleSteps[0]?.note ||
                'Periksa nilai awal variabel sebelum masuk ke alur berikutnya.'}
            </p>
          ) : (
            <ol className="space-y-1.5 text-xs text-[#475569]">
              {visibleSteps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#2563EB]">
                    #{st.step} (Baris {st.line})
                  </span>
                  <span>{st.note}</span>
                </li>
              ))}
              {hintStage === 2 && executionSteps.length > visibleSteps.length && (
                <li className="pt-1 text-[11px] italic text-[#64748B]">
                  ... {executionSteps.length - visibleSteps.length} langkah berikutnya
                  disembunyikan agar Anda bisa melatih penelusuran mandiri.
                </li>
              )}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
