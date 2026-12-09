import React from 'react';
import { Send, Table2 } from 'lucide-react';

// [LOKASI EDIT: Lembar Kerja Trace Table]
export default function TraceTableBoard({
  question,
  traceInputs = {},
  onChangeCell,
  submitting = false,
  onSubmit,
}) {
  const columns = question?.question_config?.columns || [];
  const editableRows = question?.question_config?.editable_rows || [];

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#2563EB]">
            <Table2 className="h-3.5 w-3.5" />
            Trace Table
          </span>
          <h3 className="mt-2 text-base font-bold text-[#0F172A]">{question.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#1E293B]">
            {question.instruction}
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#1E293B]">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col}
                    className="border-b border-[#E2E8F0] px-3 py-2.5 font-mono font-bold"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {editableRows.map((rowNum) => {
                const stepMeta = (question.execution_steps || []).find(
                  (s) => s.step === rowNum
                );

                return (
                  <tr key={rowNum} className="hover:bg-[#F8FAFC]/70">
                    {columns.map((col) => {
                      if (col === 'step') {
                        return (
                          <td
                            key={col}
                            className="px-3 py-2 font-mono font-semibold text-[#2563EB]"
                          >
                            #{rowNum}
                          </td>
                        );
                      }
                      if (col === 'line') {
                        return (
                          <td key={col} className="px-3 py-2 font-mono text-slate-500">
                            Baris {stepMeta?.line ?? '-'}
                          </td>
                        );
                      }

                      return (
                        <td key={col} className="px-2 py-1.5">
                          <input
                            type="text"
                            value={traceInputs[rowNum]?.[col] ?? ''}
                            onChange={(e) =>
                              onChangeCell(rowNum, col, e.target.value)
                            }
                            placeholder="nilai..."
                            className="min-w-[72px] w-full sm:w-24 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 font-mono text-xs text-[#0F172A] transition focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? 'Memeriksa...' : 'Periksa Tabel Trace'}</span>
      </button>
    </form>
  );
}
