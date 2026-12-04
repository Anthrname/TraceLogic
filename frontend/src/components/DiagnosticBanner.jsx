import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

// [LOKASI EDIT: Warna & Teks Notifikasi Diagnostik]
// Aksen garis kiri: #059669 untuk lulus, #D97706 untuk koreksi
export default function DiagnosticBanner({ result }) {
  if (!result) return null;

  const isCorrect = Boolean(result.isCorrect);

  return (
    <div
      role="status"
      className={`rounded-2xl border border-[#E2E8F0] border-l-4 bg-[#FFFFFF] p-4 shadow-sm ${
        isCorrect ? 'border-l-[#059669]' : 'border-l-[#D97706]'
      }`}
    >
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
    </div>
  );
}
