import React from 'react';
import { Puzzle, Send } from 'lucide-react';

// [LOKASI EDIT: Lembar Kerja Code Completion]
export default function CodeCompletionBoard({
  question,
  selectedOption = '',
  onSelectOption,
  submitting = false,
  onSubmit,
}) {
  const blankLine = question?.question_config?.blank_line;
  const options = question?.question_config?.options || [];

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#2563EB]">
            <Puzzle className="h-3.5 w-3.5" />
            Code Completion
          </span>
          <h3 className="mt-2 text-base font-bold text-[#0F172A]">{question.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#1E293B]">
            {question.instruction}
          </p>
        </div>

        {blankLine && (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-medium text-[#1E293B]">
            Slot kosong berada pada{' '}
            <span className="font-mono font-bold text-[#2563EB]">
              Baris {blankLine}
            </span>{' '}
            di editor kode.
          </div>
        )}

        <div className="space-y-2.5">
          {options.map((opt) => {
            const isSelected = selectedOption === opt;
            return (
              <label
                key={opt}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 font-mono text-xs transition ${
                  isSelected
                    ? 'border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#2563EB]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#2563EB]/40'
                }`}
              >
                <input
                  type="radio"
                  name="codeCompletionOption"
                  value={opt}
                  checked={isSelected}
                  onChange={() => onSelectOption(opt)}
                  className="accent-[#2563EB]"
                />
                <code>{opt}</code>
              </label>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting || !selectedOption}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? 'Memeriksa...' : 'Lengkapi & Periksa Kode'}</span>
      </button>
    </form>
  );
}
