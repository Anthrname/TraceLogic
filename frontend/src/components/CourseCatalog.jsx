import React, { useState, useEffect } from 'react';

// [LOKASI EDIT: Data Cadangan 5 Bahasa Pemrograman (Otomatis dipakai jika database masih kosong/offline)]
const FALLBACK_COURSES = [
  {
    id: 1,
    slug: 'c',
    badge: 'C',
    badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200',
    language_name: 'C',
    title: 'Belajar Dasar Pemrograman C',
    file_name: 'main.c',
    description:
      'Pahami fondasi memori, deklarasi variabel bertipe ketat, format specifier printf, perulangan, array statis, dan fungsi C.',
    total_levels: 4,
    total_questions: 6,
    completed_questions: 0
  },
  {
    id: 2,
    slug: 'cpp',
    badge: 'C++',
    badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    language_name: 'C++',
    title: 'Belajar Dasar Pemrograman C++',
    file_name: 'main.cpp',
    description:
      'Pelajari standar I/O modern C++ dengan header iostream, objek cout, alur kontrol, serta dasar pemrograman berorientasi objek.',
    total_levels: 4,
    total_questions: 4,
    completed_questions: 0
  },
  {
    id: 3,
    slug: 'php',
    badge: 'PHP',
    badgeStyle: 'bg-violet-50 text-violet-700 border-violet-200',
    language_name: 'PHP',
    title: 'Belajar Dasar Pemrograman PHP',
    file_name: 'index.php',
    description:
      'Kuasai sintaks sisi server PHP, penulisan variabel bersimbol $, penggabungan string, perbandingan ketat ===, dan Associative Array.',
    total_levels: 4,
    total_questions: 4,
    completed_questions: 0
  },
  {
    id: 4,
    slug: 'java',
    badge: 'JAVA',
    badgeStyle: 'bg-amber-50 text-amber-700 border-amber-200',
    language_name: 'Java',
    title: 'Belajar Dasar Pemrograman Java',
    file_name: 'Main.java',
    description:
      'Pelajari struktur class Java, metode utama main, System.out.println(), tipe data statis, dan pembuatan method.',
    total_levels: 4,
    total_questions: 4,
    completed_questions: 0
  },
  {
    id: 5,
    slug: 'python',
    badge: 'PY',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    language_name: 'Python',
    title: 'Belajar Dasar Pemrograman Python',
    file_name: 'main.py',
    description:
      'Kuasai sintaks ringkas Python, aturan indentasi blok kode, perulangan range(), manipulasi List, dan definisi fungsi def.',
    total_levels: 4,
    total_questions: 5,
    completed_questions: 0
  }
];

// Helper warna badge berdasarkan slug bahasa
function getBadgeStyle(slug) {
  const styles = {
    c: 'bg-sky-50 text-sky-700 border-sky-200',
    cpp: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    php: 'bg-violet-50 text-violet-700 border-violet-200',
    java: 'bg-amber-50 text-amber-700 border-amber-200',
    python: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  };
  return styles[slug] || 'bg-slate-100 text-slate-700 border-slate-200';
}

export function CourseCatalog(props) {
  const {
    user,
    currentUser,
    courses: propCourses,
    onSelectCourse,
    onOpenCourse,
    onChooseCourse,
    onStartCourse,
    onCourseSelect,
    onClickCourse,
    setSelectedCourse,
    ...restProps
  } = props;

  const activeUser = currentUser || user || { id: 1, name: 'Mahasiswa Praktikum' };

  // Deteksi otomatis fungsi callback apa pun yang dikirim dari App.jsx
  const autoDetectedCallback = Object.entries(restProps).find(
    ([key, value]) =>
      typeof value === 'function' && /^(on|handle|select|open|start|choose|set)/i.test(key)
  )?.[1];

  const handleChoose =
    onSelectCourse ||
    onOpenCourse ||
    onChooseCourse ||
    onStartCourse ||
    onCourseSelect ||
    onClickCourse ||
    setSelectedCourse ||
    autoDetectedCallback;

  const [courses, setCourses] = useState(
    Array.isArray(propCourses) && propCourses.length > 0 ? propCourses : FALLBACK_COURSES
  );
  const [tierFilter, setTierFilter] = useState('all'); // 'all' | 'basic' | 'intermediate'
  const [loading, setLoading] = useState(false);
  const [missingHandlerNotice, setMissingHandlerNotice] = useState(null);

  // [LOKASI EDIT: Pengambilan Data Katalog dari Backend API]
  useEffect(() => {
    // Jika parent (App.jsx) sudah mengirimkan daftar courses yang tidak kosong, gunakan langsung
    if (Array.isArray(propCourses) && propCourses.length > 0) {
      setCourses(propCourses);
      return;
    }

    let isMounted = true;
    async function loadCoursesFromApi() {
      setLoading(true);
      try {
        const apiBase =
          import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const userId = activeUser?.id || 1;
        const response = await fetch(`${apiBase}/courses/${userId}`);
        if (!response.ok) {
          throw new Error('Gagal mengambil data dari server backend');
        }

        const rawData = await response.json();
        // Mendukung format array langsung [...] maupun objek { courses: [...] }
        const list = Array.isArray(rawData)
          ? rawData
          : Array.isArray(rawData.courses)
          ? rawData.courses
          : [];

        if (isMounted) {
          // Jika database sudah terisi, tampilkan data asli; jika masih 0 baris, pakai FALLBACK_COURSES
          setCourses(list.length > 0 ? list : FALLBACK_COURSES);
        }
      } catch (err) {
        console.warn('[CourseCatalog] Menggunakan data cadangan lokal karena:', err.message);
        if (isMounted) {
          setCourses(FALLBACK_COURSES);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCoursesFromApi();
    return () => {
      isMounted = false;
    };
  }, [propCourses, activeUser?.id]);

  // Hitung total persentase progres keseluruhan dari 5 kelas
  const overallProgress =
    courses.length > 0
      ? Math.round(
          courses.reduce((acc, item) => {
            const total = Number(item.total_questions || item.levelCount || 4);
            const done = Number(item.completed_questions || 0);
            const pct = total > 0 ? Math.min(100, (done / total) * 100) : 0;
            return acc + pct;
          }, 0) / courses.length
        )
      : 0;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 lg:px-8 space-y-6">
      {/* BANNER HEADER KATALOG (Komposisi Warna 30% Pure White + 10% Royal Cobalt Blue) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xs">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200/80 text-xs font-medium text-[#2563EB]">
            <span>Kurikulum Dasar Multi-Bahasa · 4 Level Berjenjang</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#0F172A]">
            Pilih Kelas Bahasa Pemrograman
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Setiap level mengikuti alur yang sama: <strong className="text-slate-800">Baca Modul Materi</strong>{' '}
            &rarr; <strong className="text-slate-800">Latihan Code-Tracing</strong>. Pahami konsep
            variabel, sintaks, dan fungsinya terlebih dahulu, lalu telusuri eksekusinya baris demi
            baris.
          </p>
        </div>

        {/* Kartu Ringkasan Progres Belajar */}
        <div className="shrink-0 w-full md:w-64 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            PROGRES BELAJAR
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-[#0F172A]">{overallProgress}%</span>
            <span className="text-xs text-slate-500">dari {courses.length} kelas</span>
          </div>
          <div className="h-2 bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* STATUS LOADING RINGKAS JIKA SEDANG MENGAMBIL API */}
      {loading && (
        <div className="text-xs text-slate-500 font-mono px-1">
          Menyinkronkan progres kelas dengan server...
        </div>
      )}

      {/* PERINGATAN JIKA APP.JSX BELUM MENGIRIMKAN FUNGSI KLIK KE COURSECATALOG */}
      {missingHandlerNotice && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1">
          <div className="font-semibold">
            Tombol "{missingHandlerNotice}" diklik, tetapi App.jsx belum mengirimkan fungsi pindah halaman.
          </div>
          <p>
            Buka file <code className="font-mono font-semibold">frontend/src/App.jsx</code> pada bagian{' '}
            <code className="font-mono font-semibold">&lt;CourseCatalog ... /&gt;</code>, pastikan sudah diberi prop{' '}
            <code className="font-mono font-semibold">onSelectCourse=&#123;...&#125;</code>.
          </p>
        </div>
      )}

      {/* [LOKASI EDIT: Filter Tingkat Kesulitan (Semua / Dasar / Menengah)] */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: 'Semua Kelas' },
          { key: 'basic', label: 'Dasar (Basic)' },
          { key: 'intermediate', label: 'Menengah (Intermediate)' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setTierFilter(tab.key)}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              tierFilter === tab.key
                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-[#2563EB]/50 hover:text-[#2563EB]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* [LOKASI EDIT: Grid Kartu 5 Bahasa Pemrograman (C, C++, PHP, Java, Python)] */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses
          .filter((course) => {
            const tier =
              course.tier ||
              (String(course.slug || '').includes('intermediate')
                ? 'intermediate'
                : 'basic');
            return tierFilter === 'all' || tier === tierFilter;
          })
          .map((course) => {
          const slug = course.slug || 'c';
          const baseSlug = slug.replace('-intermediate', '');
          const tier =
            course.tier ||
            (slug.includes('intermediate') ? 'intermediate' : 'basic');
          const badgeLabel = course.badge || (course.language_name || baseSlug).toUpperCase();
          const fileName = course.file_name || course.fileName || `main.${slug}`;
          const totalQuestions = Number(course.total_questions || 4);
          const doneQuestions = Number(course.completed_questions || 0);
          const progressPct =
            totalQuestions > 0 ? Math.min(100, Math.round((doneQuestions / totalQuestions) * 100)) : 0;

          return (
            <div
              key={course.id || slug}
              className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-2xs hover:shadow-sm"
            >
              <div className="space-y-3.5">
                {/* Baris Atas: Badge Bahasa, Tier, & Nama File */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-md border font-mono text-xs font-bold ${
                        course.badgeStyle || getBadgeStyle(baseSlug)
                      }`}
                    >
                      {badgeLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        tier === 'intermediate'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {tier === 'intermediate' ? 'Intermediate' : 'Dasar'}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/80">
                    {fileName}
                  </span>
                </div>

                {/* Judul & Deskripsi Kelas */}
                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">{course.title}</h2>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {course.description || course.shortDesc}
                  </p>
                </div>

                {/* Info Kurikulum */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    <span>{course.total_levels || 4} Modul Materi</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    <span>{totalQuestions} Latihan</span>
                  </span>
                </div>
              </div>

              {/* Bagian Bawah: Progress Bar & Tombol CTA 10% Royal Cobalt Blue */}
              <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Penyelesaian</span>
                    <span className="font-mono font-semibold text-slate-700">
                      {doneQuestions}/{totalQuestions} ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (typeof handleChoose === 'function') {
                      setMissingHandlerNotice(null);
                      handleChoose(course);
                    } else {
                      console.warn('[CourseCatalog] Props yang diterima dari App.jsx:', Object.keys(props));
                      setMissingHandlerNotice(course.title);
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{doneQuestions > 0 ? 'Lanjutkan Belajar' : 'Mulai Belajar'}</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CourseCatalog;