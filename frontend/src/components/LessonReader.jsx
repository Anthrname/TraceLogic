import React from 'react';
import { ArrowRight } from 'lucide-react';

// [LOKASI EDIT: Tampilan Modul Bacaan]
export default function LessonReader({
  moduleData,
  fileName = 'main.c',
  hasQuestions = true,
  onStartPractice,
}) {
  if (!moduleData) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-8 text-center text-[14px] text-[#475569]">
        Pilih level pada panel silabus untuk membaca materi.
      </div>
    );
  }

  const content = moduleData.lesson_content || {};
  const syntaxItems = Array.isArray(content.syntax_breakdown)
    ? content.syntax_breakdown
    : [];
  const codeExample = content.code_example || {};

  return (
    <div className="space-y-8">
      {/* Pengantar Konsep */}
      <div>
        <p className="text-[14px] font-semibold text-[#2563EB]">
          Level {moduleData.level_number} · Modul Materi
        </p>
        <h2 className="mt-2 text-[28px] font-extrabold leading-tight text-[#0F172A] sm:text-[30px]">
          {moduleData.title}
        </h2>
        <p className="mt-4 text-[16px] leading-[30px] text-[#475569]">
          {content.intro}
        </p>
      </div>

      {/* Bedah Sintaks */}
      {syntaxItems.length > 0 && (
        <div>
          <h3 className="mb-4 text-[20px] font-bold text-[#0F172A]">
            Bedah Sintaks
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {syntaxItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-[12px] border border-[#E2E8F0] bg-white p-4"
              >
                <div className="overflow-x-auto rounded-[6px] bg-[#0F172A] px-3 py-1.5 font-mono text-[12px] font-medium text-white">
                  <code>{item.token}</code>
                </div>
                <h4 className="mt-3.5 text-[14px] font-bold text-[#0F172A]">
                  {item.label}
                </h4>
                <p className="mt-1.5 text-[12px] leading-[20px] text-[#475569]">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contoh Kode */}
      {codeExample.code && (
        <div className="overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#1E293B]">
          <div className="flex items-center justify-between border-b border-[#334155] bg-[#0F172A] px-4 py-2.5 font-mono text-[12px] text-[#CBD5E1]">
            <span>{fileName}</span>
            <span className="text-[#94A3B8]">Contoh Program</span>
          </div>

          <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[24px] text-[#E2E8F0]">
            <code>{codeExample.code}</code>
          </pre>

          {codeExample.output !== undefined && (
            <div className="border-t border-[#334155] bg-[#0F172A] px-5 py-3">
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                Keluaran:
              </span>
              <span className="ml-2 font-mono text-[13px] font-semibold text-emerald-400">
                {codeExample.output}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Tombol Lanjut Latihan Soal */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:flex-row">
        <div>
          <p className="text-[14px] font-bold text-[#0F172A]">
            Siap menguji pemahaman Level {moduleData.level_number}?
          </p>
          <p className="text-[12px] text-[#475569]">
            {hasQuestions
              ? 'Lanjutkan ke latihan Code-Tracing untuk melacak eksekusi baris demi baris.'
              : 'Belum ada soal latihan pada level sampel ini.'}
          </p>
        </div>

        <button
          type="button"
          disabled={!hasQuestions}
          onClick={onStartPractice}
          className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#2563EB] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
        >
          <span>Selesai Membaca &amp; Mulai Latihan</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
