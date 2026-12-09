import React, { useMemo, useState } from 'react';

// [LOKASI EDIT: Komponen Dashboard Admin (Terhubung ke Data Live MySQL)]
export default function AdminDashboard({
  courses = [],
  attemptLogs = [],
  adminOverview = null,
  onOpenStudentLogs,
  onNavigateCatalog,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');

  const students = Array.isArray(adminOverview?.students)
    ? adminOverview.students
    : [];
  const liveLogs = Array.isArray(adminOverview?.logs)
    ? adminOverview.logs
    : attemptLogs;

  const totalCourses = adminOverview?.totalCourses || courses.length || 5;
  const totalModules = adminOverview?.totalModules || totalCourses * 4;
  const totalQuestions =
    adminOverview?.totalQuestions ||
    courses.reduce((acc, c) => acc + Number(c.total_questions || 0), 0);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesQuery =
        (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCourse = courseFilter === 'ALL' || s.course === courseFilter;
      return matchesQuery && matchesCourse;
    });
  }, [students, searchQuery, courseFilter]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
      {/* Header Dashboard Admin */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#2563EB]">
            DASHBOARD ADMIN
          </p>
          <h1 className="mt-1 text-[24px] font-extrabold text-[#0F172A] sm:text-[32px]">
            Ringkasan platform
          </h1>
          <p className="mt-1 text-[14px] text-[#475569]">
            Kelola siswa, konten pembelajaran, dan hasil latihan langsung dari database MySQL.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateCatalog}
          className="rounded-[8px] bg-[#2563EB] px-6 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          Kelola konten
        </button>
      </div>

      {/* 4 Kartu Metrik KPI (2x2 di HP, 4 kolom di Desktop) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        {[
          {
            label: 'Siswa terdaftar',
            value: adminOverview ? adminOverview.totalStudents : students.length,
            note: 'akun siswa di TraceLogic',
          },
          {
            label: 'Kelas bahasa',
            value: totalCourses,
            note: 'C, C++, PHP, Java, Python',
          },
          {
            label: 'Modul materi',
            value: totalModules,
            note: 'modul di seluruh kelas',
          },
          {
            label: 'Soal latihan',
            value: totalQuestions,
            note: 'soal dengan kunci jawaban',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[12px] border border-[#E2E8F0] bg-white p-5"
          >
            <p className="text-[12px] font-semibold text-[#64748B]">{stat.label}</p>
            <p className="mt-2 text-[30px] font-bold text-[#0F172A]">{stat.value}</p>
            <p className="mt-1 text-[12px] text-[#64748B]">{stat.note}</p>
          </div>
        ))}
      </div>

      {/* 3 Kartu Aksi Cepat */}
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { title: 'Kelola siswa', desc: 'Pantau akun dan progres siswa.', action: onOpenStudentLogs },
          { title: 'Kelola materi & soal', desc: 'Lihat modul dan latihan per bahasa.', action: onNavigateCatalog },
          { title: 'Rekap nilai', desc: 'Lihat hasil dan riwayat koreksi.', action: onOpenStudentLogs },
        ].map((card) => (
          <button
            key={card.title}
            type="button"
            onClick={card.action}
            className="flex items-start justify-between rounded-[12px] border border-[#E2E8F0] bg-white p-5 text-left transition hover:border-[#2563EB]/60"
          >
            <div>
              <h3 className="text-[16px] font-bold text-[#2563EB]">{card.title}</h3>
              <p className="mt-1 text-[12px] text-[#475569]">{card.desc}</p>
            </div>
            <span className="text-[18px] font-medium text-[#2563EB]">→</span>
          </button>
        ))}
      </div>

      {/* Konten Utama: Aktivitas Siswa (Kiri) + Konten Belajar & Keamanan (Kanan) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Tabel Aktivitas Siswa Live */}
        <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-[#0F172A]">Aktivitas siswa</h2>
            <button
              type="button"
              onClick={onOpenStudentLogs}
              className="text-[12px] font-semibold text-[#2563EB]"
            >
              Lihat semua →
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau email siswa"
              className="h-[42px] flex-1 rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-[13px] text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
            />
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-[42px] rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-medium text-[#475569] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">Semua kelas</option>
              <option value="C">C</option>
              <option value="C++">C++</option>
              <option value="PHP">PHP</option>
              <option value="Java">Java</option>
              <option value="Python">Python</option>
            </select>
          </div>

          <div className="mt-4 overflow-x-auto">
            {filteredStudents.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-[#64748B]">
                Belum ada data siswa yang cocok dengan filter.
              </p>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[11px] font-semibold text-[#64748B]">
                    <th className="px-4 py-2.5">SISWA</th>
                    <th className="px-4 py-2.5">KELAS TERAKHIR</th>
                    <th className="px-4 py-2.5">PROGRES</th>
                    <th className="px-4 py-2.5">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td className="px-4 py-3">
                        <div className="text-[14px] font-semibold text-[#0F172A]">
                          {student.name}
                        </div>
                        <div className="text-[11px] text-[#64748B]">{student.email}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[14px] font-medium text-[#0F172A]">
                        {student.course}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[12px] font-semibold text-[#2563EB]">
                          {student.progress}%
                        </div>
                        <div className="mt-1 h-[6px] w-24 overflow-hidden rounded-[3px] bg-[#F1F5F9]">
                          <div
                            className="h-full rounded-[3px] bg-[#2563EB]"
                            style={{ width: `${student.progress}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={onOpenStudentLogs}
                          className="text-[12px] font-semibold text-[#2563EB]"
                        >
                          Lihat hasil
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Kolom Kanan: Konten Belajar & Akses Admin Terbatas */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6">
            <h3 className="text-[18px] font-bold text-[#0F172A]">Konten belajar</h3>
            <div className="mt-4 space-y-3 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#475569]">Kelas bahasa</span>
                <span className="font-semibold text-[#0F172A]">{totalCourses} kelas</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Modul materi</span>
                <span className="font-semibold text-[#0F172A]">{totalModules} modul</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Soal latihan</span>
                <span className="font-semibold text-[#0F172A]">{totalQuestions} soal</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateCatalog}
              className="mt-5 text-[14px] font-semibold text-[#2563EB]"
            >
              Kelola konten →
            </button>
          </div>

          <div className="rounded-[12px] bg-[#EFF6FF] p-6">
            <h3 className="text-[16px] font-bold text-[#2563EB]">
              Akses admin terbatas
            </h3>
            <p className="mt-2 text-[14px] leading-[22px] text-[#475569]">
              Akun admin dibuat secara internal dan dilindungi token JWT. Pendaftaran
              publik hanya untuk siswa.
            </p>
            <button
              type="button"
              onClick={onOpenStudentLogs}
              className="mt-4 text-[12px] font-semibold text-[#2563EB]"
            >
              Lihat riwayat akses →
            </button>
          </div>
        </aside>
      </div>

      {/* Log Percobaan Terbaru (attempt_logs) */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-bold text-[#0F172A]">
            Riwayat attempt_logs terbaru
          </h3>
          <button
            type="button"
            onClick={onOpenStudentLogs}
            className="text-[12px] font-semibold text-[#2563EB]"
          >
            Lihat riwayat →
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {liveLogs.length === 0 ? (
            <p className="text-[13px] text-[#64748B]">
              Belum ada log percobaan baru dari database.
            </p>
          ) : (
            liveLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 text-[13px]"
              >
                <span className="text-[#475569]">
                  {log.studentName && (
                    <strong className="text-[#0F172A]">{log.studentName} · </strong>
                  )}
                  <strong className="text-[#0F172A]">
                    {log.languageName || log.language_name}
                  </strong>{' '}
                  · {log.questionTitle || log.question_title}
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                    log.status === 'PASSED'
                      ? 'bg-emerald-50 text-[#059669]'
                      : 'bg-amber-50 text-[#D97706]'
                  }`}
                >
                  {log.status}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
