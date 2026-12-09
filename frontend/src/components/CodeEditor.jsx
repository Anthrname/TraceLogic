import React, { useEffect, useState } from 'react';

// [LOKASI EDIT: Kecepatan Simulasi]
const SPEED_OPTIONS = [
  { label: '0.5x', ms: 1800 },
  { label: '1x', ms: 1000 },
  { label: '2x', ms: 500 },
];

const LANGUAGE_KEYWORDS = {
  c: new Set(['int', 'char', 'float', 'double', 'void', 'return', 'if', 'else', 'for', 'while', 'printf', 'include']),
  cpp: new Set(['int', 'char', 'float', 'double', 'void', 'return', 'if', 'else', 'for', 'while', 'std', 'cout', 'vector', 'include']),
  php: new Set(['php', 'echo', 'if', 'elseif', 'else', 'for', 'foreach', 'while', 'function', 'return']),
  java: new Set(['public', 'static', 'void', 'class', 'int', 'String', 'if', 'else', 'for', 'while', 'return', 'System', 'out', 'println']),
  python: new Set(['def', 'return', 'if', 'elif', 'else', 'for', 'in', 'range', 'while', 'print', 'True', 'False', 'None']),
};

function highlightLine(line, languageSlug = 'c') {
  const normalizedSlug = String(languageSlug || 'c').replace('-intermediate', '');
  const keywords = LANGUAGE_KEYWORDS[normalizedSlug] || LANGUAGE_KEYWORDS.c;
  const tokenRegex = /(".*?"|'.*?'|\$[a-zA-Z_]\w*|#.*|\/\/.*|\b\d+\b|\b[a-zA-Z_]\w*\b)/g;

  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`plain-${lastIndex}`} className="text-[#E2E8F0]">
          {line.slice(lastIndex, match.index)}
        </span>
      );
    }

    const token = match[0];
    let className = 'text-[#E2E8F0]';

    if (token.startsWith('//') || (token.startsWith('#') && languageSlug === 'python')) {
      className = 'italic text-slate-400';
    } else if (token.startsWith('#')) {
      className = 'text-violet-400';
    } else if (token.startsWith('"') || token.startsWith("'")) {
      className = 'text-emerald-400';
    } else if (token.startsWith('$')) {
      className = 'text-amber-300';
    } else if (/^\d+$/.test(token)) {
      className = 'text-orange-300';
    } else if (keywords.has(token)) {
      className = 'font-semibold text-sky-400';
    }

    parts.push(
      <span key={`tok-${match.index}`} className={className}>
        {token}
      </span>
    );

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(
      <span key={`tail-${lastIndex}`} className="text-[#E2E8F0]">
        {line.slice(lastIndex)}
      </span>
    );
  }

  return parts.length > 0 ? parts : <span className="text-[#E2E8F0]">{line}</span>;
}

export default function CodeEditor({
  fileName = 'main.c',
  courseSlug = 'c',
  codeLines = [],
  executionSteps = [],
  resetSignal = 0,
  canSimulate = false,
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(SPEED_OPTIONS[1].ms);

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [fileName, codeLines, executionSteps, resetSignal, canSimulate]);

  useEffect(() => {
    if (!canSimulate || !isPlaying || executionSteps.length === 0) return;
    if (stepIndex >= executionSteps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, executionSteps.length - 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [canSimulate, isPlaying, stepIndex, executionSteps.length, speedMs]);

  const currentStep = canSimulate ? executionSteps[stepIndex] || null : null;
  const previousStep =
    canSimulate && stepIndex > 0 ? executionSteps[stepIndex - 1] || null : null;
  const activeLineNumber = currentStep?.line || null;
  const watchVariables = currentStep?.variables || {};
  const prevVariables = previousStep?.variables || {};

  return (
    <div className="overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#1E293B]">
      {/* Kontrol Simulasi Top Bar sesuai Frame Figma 4:8 (Responsif Mobile) */}
      <div className="flex flex-col gap-2.5 bg-[#0F172A] px-3.5 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="relative flex items-center gap-3 pb-0.5">
            <span className="font-mono text-[12px] font-medium text-white">
              {fileName}
            </span>
            <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-[#2563EB]" />
          </div>

          {/* Kecepatan simulasi tampil di kanan atas pada mobile */}
          <div className="flex items-center gap-1 sm:hidden">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                disabled={!canSimulate}
                onClick={() => setSpeedMs(opt.ms)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition disabled:opacity-40 ${
                  speedMs === opt.ms
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#1E293B] text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
          <div className="hidden items-center gap-1 sm:flex">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                disabled={!canSimulate}
                onClick={() => setSpeedMs(opt.ms)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition disabled:opacity-40 ${speedMs === opt.ms
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#1E293B] text-slate-400 hover:text-white'
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!canSimulate || stepIndex === 0}
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((prev) => Math.max(0, prev - 1));
            }}
            className="rounded-[8px] border border-[#E2E8F0] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40 sm:px-2.5 sm:py-1"
          >
            ◀ Back
          </button>

          <button
            type="button"
            disabled={!canSimulate}
            onClick={() => setIsPlaying((prev) => !prev)}
            className="rounded-[8px] bg-[#2563EB] px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 sm:py-1"
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>

          <button
            type="button"
            disabled={!canSimulate || stepIndex >= executionSteps.length - 1}
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((prev) =>
                Math.min(executionSteps.length - 1, prev + 1)
              );
            }}
            className="rounded-[8px] border border-[#E2E8F0] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40 sm:px-2.5 sm:py-1"
          >
            Next ▶
          </button>
        </div>
      </div>

      {/* Baris Kode */}
      <div className="overflow-x-auto py-3.5 font-mono text-[12px] leading-[26px] sm:py-4 sm:text-[13px] sm:leading-[28px]">
        {codeLines.map((line, idx) => {
          const lineNum = idx + 1;
          const isActive = activeLineNumber === lineNum;
          return (
            <div
              key={lineNum}
              className={`flex items-center px-3 ${isActive ? 'bg-[#203D70]' : ''
                }`}
            >
              <span className="w-7 shrink-0 select-none pr-2 text-right text-[#64748B]">
                {lineNum}
              </span>
              <span className="w-5 shrink-0 select-none text-center text-[#60A5FA]">
                {isActive ? '▶' : ''}
              </span>
              <pre className="whitespace-pre">
                <code>{highlightLine(line, courseSlug)}</code>
              </pre>
            </div>
          );
        })}
      </div>

      {/* Panel Watch / Memori Variabel */}
      <div className="bg-[#0F172A] px-4 py-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
            WATCH / MEMORI VARIABEL
          </span>
          {canSimulate && currentStep?.note && (
            <span className="text-[11px] text-sky-300">{currentStep.note}</span>
          )}
        </div>

        {!canSimulate ? (
          <div className="rounded-[8px] border border-[#334155] bg-[#1E293B]/60 px-3.5 py-2.5 text-[12px] text-[#94A3B8]">
            Simulasi trace &amp; memori variabel terbuka otomatis setelah Anda
            mengirim jawaban agar Anda bisa menelusuri alur logikanya secara mandiri terlebih dahulu.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {Object.keys(watchVariables).length === 0 ? (
              <span className="font-mono text-[12px] text-[#64748B]">
                Belum ada variabel aktif.
              </span>
            ) : (
              Object.entries(watchVariables).map(([key, val]) => {
                const isChanged =
                  val !== null &&
                  val !== undefined &&
                  JSON.stringify(prevVariables[key]) !== JSON.stringify(val);

                return (
                  <div
                    key={key}
                    className={`rounded-[6px] border px-3 py-1.5 font-mono text-[13px] transition-colors ${
                      isChanged
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-[#334155] bg-[#0F172A] text-[#E2E8F0]'
                    }`}
                  >
                    {key} ={' '}
                    {val === null || val === undefined ? '—' : JSON.stringify(val)}
                    {isChanged && (
                      <span className="ml-1.5 text-[10px] font-semibold text-amber-300">
                        • berubah
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
