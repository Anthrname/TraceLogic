import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, FileQuestion, Lock, Unlock } from 'lucide-react';

// [LOKASI EDIT: Tombol Mode Demo & Kunci Level]
const DEMO_BUTTON_LABEL_ON = 'Mode Demo Aktif (Semua Terbuka)';
const DEMO_BUTTON_LABEL_OFF = 'Mode Demo (Buka Semua Level)';
const LOCKED_LEVEL_MESSAGE = 'Selesaikan seluruh soal pada level sebelumnya untuk membuka.';

export default function LevelSidebar({
  syllabus = [],
  activeLevel = 1,
  activeStage = 'lesson',
  activeQuestionId = null,
  demoMode = false,
  onToggleDemoMode,
  onSelectModule,
  onSelectQuestion,
}) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <aside className="lg:col-span-3">
      {/* Tombol Buka/Tutup Silabus di HP (< lg) */}
      <button
        type="button"
        onClick={() => setMobileExpanded((prev) => !prev)}
        className="mb-3 flex w-full items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 text-left lg:hidden"
      >
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Silabus ({syllabus.length} Level)
          </span>
          <p className="text-xs font-bold text-[#0F172A]">
            Level {activeLevel} • {activeStage === 'lesson' ? 'Modul Materi' : 'Latihan Soal'}
          </p>
        </div>
        {mobileExpanded ? (
          <ChevronUp className="h-4 w-4 text-[#475569]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#475569]" />
        )}
      </button>

      <div
        className={`space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 ${
          mobileExpanded ? 'block' : 'hidden lg:block'
        }`}
      >
        {/* Header & Tombol Toggle Mode Demo */}
        <div className="space-y-2.5 border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1E293B]">
              Silabus 4 Level
            </h2>
            <span className="rounded-md bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold text-[#1E293B] ring-1 ring-[#E2E8F0]">
              {syllabus.length} Level
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleDemoMode}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              demoMode
                ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B] hover:border-[#2563EB]/50 hover:text-[#2563EB]'
            }`}
          >
            {demoMode ? (
              <Unlock className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            <span>{demoMode ? DEMO_BUTTON_LABEL_ON : DEMO_BUTTON_LABEL_OFF}</span>
          </button>
        </div>

        {/* Daftar 4 Level Berjenjang */}
        <div className="space-y-3">
          {syllabus.map((mod) => {
            const isUnlocked = demoMode || mod.is_unlocked;
            const isLevelActive = mod.level_number === activeLevel;
            const questions = Array.isArray(mod.questions) ? mod.questions : [];
            const allDone =
              questions.length > 0 && questions.every((q) => q.is_completed);

            return (
              <div
                key={mod.id}
                className={`rounded-xl border p-3 transition ${
                  !isUnlocked
                    ? 'border-[#E2E8F0] bg-[#F8FAFC] opacity-75'
                    : isLevelActive
                    ? 'border-[#2563EB]/60 bg-[#FFFFFF]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF]'
                }`}
              >
                {/* Judul Level */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#2563EB]">
                      Level {mod.level_number}
                    </span>
                    <h3 className="text-xs font-bold text-[#0F172A]">{mod.title}</h3>
                  </div>

                  {!isUnlocked ? (
                    <span
                      title={LOCKED_LEVEL_MESSAGE}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-[#1E293B]"
                    >
                      🔒
                    </span>
                  ) : allDone ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                  ) : null}
                </div>

                {!isUnlocked ? (
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                    {LOCKED_LEVEL_MESSAGE}
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-1.5">
                    {/* Item Modul Materi */}
                    <button
                      type="button"
                      onClick={() => onSelectModule(mod.level_number)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        isLevelActive && activeStage === 'lesson'
                          ? 'bg-[#2563EB] font-semibold text-white'
                          : 'bg-[#F8FAFC] text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">Modul: Konsep &amp; Sintaks</span>
                    </button>

                    {/* Daftar Soal Latihan */}
                    {questions.length === 0 ? (
                      <div className="px-2.5 py-1 text-[11px] italic text-slate-400">
                        Belum ada soal latihan
                      </div>
                    ) : (
                      questions.map((q, idx) => {
                        const isQuestionSelected =
                          isLevelActive &&
                          activeStage === 'practice' &&
                          activeQuestionId === q.id;

                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => onSelectQuestion(mod.level_number, q.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                              isQuestionSelected
                                ? 'bg-[#2563EB] font-semibold text-white'
                                : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <FileQuestion className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                Soal {idx + 1}: {q.title}
                              </span>
                            </span>
                            {q.is_completed && (
                              <CheckCircle2
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isQuestionSelected ? 'text-white' : 'text-[#059669]'
                                }`}
                              />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
