import React from 'react';
import { Award, Flame, Target, Trophy, Zap } from 'lucide-react';

// [LOKASI EDIT: Komponen Dashboard Siswa Sesuai Frame Figma 4:227]
export default function StudentDashboard({
  user,
  courses = [],
  attemptLogs = [],
  gamification = null,
  leaderboard = [],
  onSelectCourse,
  onPracticeWeakness,
  onNavigateCatalog,
  onOpenLogs,
}) {
  const firstName = (user?.name || 'Siswa').split(' ')[0];

  const totalAll = courses.reduce(
    (acc, c) => acc + Number(c.total_questions || 0),
    0
  );
  const completedAll = courses.reduce(
    (acc, c) => acc + Number(c.completed_questions || 0),
    0
  );
  const overallPercent =
    totalAll > 0 ? Math.round((completedAll / totalAll) * 100) : 0;

  const activeCourses = courses.filter(
    (c) => Number(c.completed_questions || 0) > 0
  );
  const activeNames =
    activeCourses.length > 0
      ? activeCourses.map((c) => c.language_name).join(', ')
      : 'Belum ada kelas aktif';

  const passedLogs = attemptLogs.filter((l) => l.status === 'PASSED');
  const avgScore =
    attemptLogs.length > 0
      ? Math.round((passedLogs.length / attemptLogs.length) * 100)
      : 0;

  // Pilih kelas yang sedang berjalan atau kelas pertama untuk kartu "LANJUTKAN BELAJAR"
  const featuredCourse =
    activeCourses[0] || courses[0] || {
      id: 1,
      slug: 'c',
      language_name: 'C',
      title: 'Belajar Dasar Pemrograman C',
      total_questions: 4,
      completed_questions: 0,
    };

  const featuredTotal = Number(featuredCourse.total_questions || 0);
  const featuredDone = Number(featuredCourse.completed_questions || 0);
  const featuredPercent =
    featuredTotal > 0 ? Math.round((featuredDone / featuredTotal) * 100) : 0;

  const weeklyTarget = 5;
  const weeklyDone = Math.min(weeklyTarget, completedAll);
  const weeklyPercent = Math.round((weeklyDone / weeklyTarget) * 100);

  // [LOKASI EDIT: Analisis Kelemahan Topik (Skill Insight) dari attempt_logs]
  const levelTitles = {
    1: 'Fondasi Sintaks & I/O',
    2: 'Logika & Alur Kontrol',
    3: 'Struktur Data Dasar',
    4: 'Modularitas & Ujian Akhir',
  };
  const skillStats = [1, 2, 3, 4]
    .map((lvl) => {
      const logsForLevel = attemptLogs.filter(
        (l) => Number(l.level_number) === lvl
      );
      const total = logsForLevel.length;
      const passed = logsForLevel.filter((l) => l.status === 'PASSED').length;
      const accuracy = total > 0 ? Math.round((passed / total) * 100) : null;
      return {
        level: lvl,
        title: levelTitles[lvl],
        total,
        passed,
        accuracy,
      };
    })
    .filter((s) => s.total > 0);

  const strongestSkill =
    skillStats.length > 0
      ? [...skillStats].sort((a, b) => b.accuracy - a.accuracy)[0]
      : null;
  const weakestSkill =
    skillStats.length > 1
      ? [...skillStats].sort((a, b) => a.accuracy - b.accuracy)[0]
      : skillStats[0] && skillStats[0].accuracy < 70
      ? skillStats[0]
      : null;

  const displayedMyCourses =
    activeCourses.length > 0 ? activeCourses.slice(0, 3) : courses.slice(0, 3);

  const xp = gamification?.xp ?? completedAll * 100;
  const rank = gamification?.rank || { level: 1, title: 'Pemula Logika', nextXp: 200 };
  const streak = gamification?.streak ?? 0;
  const badges = gamification?.badges || [];
  const weakestTarget = gamification?.weakestTarget || null;
  const rankProgressPercent = rank.nextXp
    ? Math.min(100, Math.round((xp / rank.nextXp) * 100))
    : 100;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
      {/* Header Dashboard Siswa */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#2563EB]">
            DASHBOARD SISWA
          </p>
          <h1 className="mt-1 text-[24px] font-extrabold text-[#0F172A] sm:text-[32px]">
            Selamat belajar, {firstName}!
          </h1>
          <p className="mt-1 text-[14px] text-[#475569]">
            Lanjutkan langkah kecilmu. Setiap latihan membuat logikamu semakin kuat.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateCatalog}
          className="rounded-[8px] border border-[#E2E8F0] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB]"
        >
          Lihat katalog kelas
        </button>
      </div>

      {/* 4 Kartu Statistik KPI (2x2 di HP, 4 kolom di Desktop) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        {[
          {
            label: 'Progres belajar',
            value: `${overallPercent}%`,
            note: `dari ${courses.length || 5} kelas tersedia`,
          },
          {
            label: 'Kelas aktif',
            value: activeCourses.length,
            note: activeNames,
          },
          {
            label: 'Latihan selesai',
            value: completedAll,
            note: 'latihan berhasil diselesaikan',
          },
          {
            label: 'Rata-rata nilai',
            value: avgScore,
            note: 'dari latihan yang dinilai',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[12px] border border-[#E2E8F0] bg-white p-5"
          >
            <p className="text-[12px] font-semibold text-[#64748B]">{stat.label}</p>
            <p className="mt-2 text-[30px] font-bold text-[#0F172A]">{stat.value}</p>
            <p className="mt-1 truncate text-[12px] text-[#64748B]">{stat.note}</p>
          </div>
        ))}
      </div>

      {/* Baris Tengah: Lanjutkan Belajar (8 col) + Target Minggu Ini (4 col) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-[12px] border border-[#E2E8F0] bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-[6px] bg-[#EFF6FF] px-3 py-1 text-[12px] font-semibold text-[#2563EB]">
                LANJUTKAN BELAJAR
              </span>
              <h2 className="mt-3 text-[24px] font-bold text-[#0F172A]">
                {featuredCourse.title}
              </h2>
              <p className="mt-1 text-[14px] font-medium text-[#475569]">
                Level 1 · Fondasi Sintaks &amp; Input/Output
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectCourse(featuredCourse)}
              className="rounded-[8px] bg-[#2563EB] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Lanjutkan modul →
            </button>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#64748B]">Progres kelas</span>
              <span className="font-semibold text-[#2563EB]">
                {featuredPercent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[#F1F5F9]">
              <div
                className="h-full rounded-[4px] bg-[#2563EB] transition-all duration-300"
                style={{ width: `${featuredPercent}%` }}
              />
            </div>
            <p className="mt-2.5 text-[12px] text-[#64748B]">
              Terakhir dipelajari: hari ini
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-[12px] border border-[#E2E8F0] bg-white p-6 lg:col-span-4">
          <div>
            <h2 className="text-[18px] font-bold text-[#0F172A]">
              Target minggu ini
            </h2>
            <p className="mt-2 text-[24px] font-bold text-[#2563EB]">
              {weeklyDone} dari {weeklyTarget} latihan
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-[4px] bg-[#F1F5F9]">
              <div
                className="h-full rounded-[4px] bg-[#2563EB] transition-all duration-300"
                style={{ width: `${weeklyPercent}%` }}
              />
            </div>
            <p className="mt-4 text-[14px] leading-[22px] text-[#475569]">
              {weeklyDone >= weeklyTarget
                ? 'Target mingguan tercapai! Pertahankan ritme belajarmu.'
                : `${weeklyTarget - weeklyDone} latihan lagi untuk mencapai target. Pertahankan ritme belajarmu!`}
            </p>
          </div>
          <p className="mt-4 text-[12px] font-medium text-[#64748B]">
            Minggu berjalan
          </p>
        </section>
      </div>

      {/* Bagian Kelas Saya */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-[#0F172A]">Kelas saya</h2>
          <button
            type="button"
            onClick={onNavigateCatalog}
            className="text-[14px] font-semibold text-[#2563EB]"
          >
            Lihat semua kelas →
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {displayedMyCourses.map((course) => {
            const total = Number(course.total_questions || 0);
            const done = Number(course.completed_questions || 0);
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectCourse(course)}
                className="flex flex-col justify-between rounded-[12px] border border-[#E2E8F0] bg-white p-5 text-left transition hover:border-[#2563EB]/60"
              >
                <div className="w-full">
                  <div className="flex items-center justify-between">
                    <span className="rounded-[6px] bg-[#0F172A] px-2.5 py-1 text-[12px] font-semibold text-white">
                      {course.language_name}
                    </span>
                    <span className="text-[12px] font-semibold text-[#2563EB]">
                      {pct}%
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-[16px] font-bold text-[#0F172A]">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-[12px] text-[#64748B]">
                    {done}/{total} Latihan Selesai
                  </p>
                </div>

                <div className="mt-4 h-2 w-full overflow-hidden rounded-[4px] bg-[#F1F5F9]">
                  <div
                    className="h-full rounded-[4px] bg-[#2563EB] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bagian Gamifikasi: XP, Streak, Badge & Papan Peringkat */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[#2563EB]">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  Level {rank.level} · {rank.title}
                </p>
                <h2 className="text-[20px] font-extrabold text-[#0F172A]">
                  {xp.toLocaleString('id-ID')} XP
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-2">
              <Flame className="h-5 w-5 text-[#D97706]" />
              <div>
                <p className="text-[11px] font-semibold text-[#92400E]">Daily Streak</p>
                <p className="text-[14px] font-extrabold text-[#B45309]">
                  {streak} hari berturut-turut
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#64748B]">
                Progres menuju peringkat berikutnya
              </span>
              <span className="font-semibold text-[#2563EB]">
                {rank.nextXp ? `${xp} / ${rank.nextXp} XP` : 'Peringkat Maksimal'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[#F1F5F9]">
              <div
                className="h-full rounded-[4px] bg-[#2563EB] transition-all duration-300"
                style={{ width: `${rankProgressPercent}%` }}
              />
            </div>
          </div>

          {badges.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 flex items-center gap-1.5 text-[12px] font-bold text-[#0F172A]">
                <Award className="h-4 w-4 text-[#2563EB]" />
                <span>Lencana Pencapaian</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <span
                    key={badge.id}
                    title={badge.description}
                    className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11px] font-semibold ${
                      badge.unlocked
                        ? 'border-emerald-200 bg-emerald-50 text-[#047857]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
                    }`}
                  >
                    <span>{badge.unlocked ? '★' : '○'}</span>
                    <span>{badge.label}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[18px] font-bold text-[#0F172A]">
              <Trophy className="h-5 w-5 text-[#D97706]" />
              <span>Papan Peringkat</span>
            </h2>
            <span className="text-[11px] font-semibold text-[#64748B]">Top Siswa</span>
          </div>

          {leaderboard.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#64748B]">
              Belum ada data peringkat. Selesaikan latihan untuk masuk papan peringkat!
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {leaderboard.slice(0, 5).map((entry) => {
                const isMe = Number(entry.userId) === Number(user?.id);
                return (
                  <div
                    key={entry.userId}
                    className={`flex items-center justify-between rounded-[10px] border px-3 py-2 text-[12px] ${
                      isMe
                        ? 'border-[#2563EB]/40 bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                          entry.rankPosition === 1
                            ? 'bg-amber-100 text-[#B45309]'
                            : entry.rankPosition === 2
                            ? 'bg-slate-200 text-[#334155]'
                            : entry.rankPosition === 3
                            ? 'bg-orange-100 text-[#C2410C]'
                            : 'bg-white text-[#64748B]'
                        }`}
                      >
                        {entry.rankPosition}
                      </span>
                      <div className="truncate">
                        <p className="truncate font-bold text-[#0F172A]">
                          {entry.name} {isMe && <span className="text-[#2563EB]">(Anda)</span>}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {entry.rank?.title || 'Pemula Logika'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-[#2563EB]">
                      {entry.xp} XP
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Analisis Kelemahan Topik (Skill Insight) */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[18px] font-bold text-[#0F172A]">
              Analisis Kemampuan (Skill Insight)
            </h2>
            <p className="mt-0.5 text-[12px] text-[#64748B]">
              Dihitung otomatis dari riwayat percobaan Anda di setiap tingkatan level.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {strongestSkill && (
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="rounded-[6px] bg-emerald-50 px-2.5 py-1 text-[#047857]">
                  Kuat di: Level {strongestSkill.level} ({strongestSkill.accuracy}%)
                </span>
                {weakestSkill && weakestSkill.accuracy < 80 && (
                  <span className="rounded-[6px] bg-amber-50 px-2.5 py-1 text-[#D97706]">
                    Perlu latihan lagi: Level {weakestSkill.level} ({weakestSkill.accuracy}%)
                  </span>
                )}
              </div>
            )}
            {weakestTarget && onPracticeWeakness && (
              <button
                type="button"
                onClick={() => onPracticeWeakness(weakestTarget)}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#2563EB] px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                <Target className="h-3.5 w-3.5" />
                <span>
                  Latih Kelemahan ({weakestTarget.languageName} Lv.{weakestTarget.levelNumber}) →
                </span>
              </button>
            )}
          </div>
        </div>

        {skillStats.length === 0 ? (
          <p className="mt-4 text-[13px] text-[#64748B]">
            Selesaikan minimal 1 latihan soal untuk melihat analisis topik terkuat dan
            topik yang perlu diperkuat.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {skillStats.map((item) => (
              <div
                key={item.level}
                className="rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-bold text-[#2563EB]">Level {item.level}</span>
                  <span className="font-mono font-bold text-[#0F172A]">
                    {item.accuracy}%
                  </span>
                </div>
                <p className="mt-1 text-[12px] font-semibold text-[#0F172A]">
                  {item.title}
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      item.accuracy >= 70 ? 'bg-[#059669]' : 'bg-[#D97706]'
                    }`}
                    style={{ width: `${item.accuracy}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-[#64748B]">
                  {item.passed} lulus dari {item.total} percobaan
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Tabel Latihan Terakhir */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-[#0F172A]">
            Latihan terakhir
          </h2>
          <button
            type="button"
            onClick={onOpenLogs}
            className="text-[14px] font-semibold text-[#2563EB]"
          >
            Lihat semua nilai →
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          {attemptLogs.length === 0 ? (
            <p className="py-4 text-[13px] text-[#64748B]">
              Belum ada riwayat latihan. Mulai belajar dari salah satu kelas di atas!
            </p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#F8FAFC] text-[11px] font-semibold text-[#64748B]">
                  <th className="px-4 py-2.5">LATIHAN</th>
                  <th className="px-4 py-2.5">KELAS</th>
                  <th className="px-4 py-2.5">NILAI</th>
                  <th className="px-4 py-2.5">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[12px]">
                {attemptLogs.slice(0, 5).map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 font-medium text-[#0F172A]">
                      {log.question_title}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      Belajar Dasar Pemrograman {log.language_name}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#0F172A]">
                      {log.status === 'PASSED' ? 100 : 0}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          log.status === 'PASSED'
                            ? 'text-[#047857]'
                            : 'text-[#D97706]'
                        }`}
                      >
                        {log.status === 'PASSED' ? 'Selesai' : 'Perlu Ulang'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  );
}
