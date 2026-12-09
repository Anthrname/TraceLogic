import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import CodeEditor from './CodeEditor';
import TraceTableBoard from './TraceTableBoard';
import CodeCompletionBoard from './CodeCompletionBoard';
import FlowPredictionBoard from './FlowPredictionBoard';
import DiagnosticBanner from './DiagnosticBanner';

// [LOKASI EDIT: Tata Letak Workspace Latihan Soal Code-Tracing]
export default function WorkspaceBoard({
  question,
  traceInputs,
  selectedOption,
  submitting,
  attemptResult,
  failedAttempts = 0,
  hasNextLevel = false,
  demoMode = false,
  onChangeTraceCell,
  onSelectOption,
  onSubmitAnswer,
  onNextLevel,
  onPracticeAgain,
}) {
  const [resetSignal, setResetSignal] = useState(0);
  const canSimulate = Boolean(attemptResult) || demoMode;

  if (!question) return null;

  const renderBoard = () => {
    if (question.question_type === 'trace_table') {
      return (
        <TraceTableBoard
          question={question}
          traceInputs={traceInputs}
          onChangeCell={onChangeTraceCell}
          submitting={submitting}
          onSubmit={onSubmitAnswer}
        />
      );
    }

    if (question.question_type === 'code_completion') {
      return (
        <CodeCompletionBoard
          question={question}
          selectedOption={selectedOption}
          onSelectOption={onSelectOption}
          submitting={submitting}
          onSubmit={onSubmitAnswer}
        />
      );
    }

    return (
      <FlowPredictionBoard
        question={question}
        selectedOption={selectedOption}
        onSelectOption={onSelectOption}
        submitting={submitting}
        onSubmit={onSubmitAnswer}
      />
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Panel Kiri: Instruksi + Simulasi Editor Kode */}
        <div className="space-y-4 xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E2E8F0] bg-white p-4">
            <p className="flex-1 text-[13px] leading-[22px] text-[#475569]">
              <strong className="text-[#0F172A]">Instruksi:</strong>{' '}
              {question.instruction}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              {attemptResult && onPracticeAgain && (
                <button
                  type="button"
                  onClick={() => {
                    setResetSignal((prev) => prev + 1);
                    onPracticeAgain();
                  }}
                  className="inline-flex items-center gap-1 rounded-[8px] border border-[#2563EB]/40 bg-[#EFF6FF] px-3 py-1.5 text-[12px] font-semibold text-[#2563EB] transition hover:bg-blue-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Ulangi Latihan</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setResetSignal((prev) => prev + 1)}
                className="rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                Reset Simulasi
              </button>
            </div>
          </div>

          <CodeEditor
            fileName={question.file_name}
            courseSlug={question.course_slug}
            codeLines={question.code_lines || []}
            executionSteps={question.execution_steps || []}
            resetSignal={resetSignal}
            canSimulate={canSimulate}
          />
        </div>

        {/* Panel Kanan: Lembar Kerja Soal */}
        <div className="xl:col-span-6">{renderBoard()}</div>
      </div>

      {/* Kotak Catatan Diagnostik di Bawah */}
      <DiagnosticBanner
        result={attemptResult}
        failedAttempts={failedAttempts}
        executionSteps={question.execution_steps || []}
        hasNextLevel={hasNextLevel}
        onNextLevel={onNextLevel}
      />
    </div>
  );
}
