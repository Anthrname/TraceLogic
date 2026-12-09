import React, { useState } from 'react';

export default function AuthPage({
  apiBaseUrl = 'http://localhost:5000/api',
  onAuthSuccess,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // [LOKASI EDIT: Logika Submit Masuk & Daftar Akun via JWT API]
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'register') {
      if (!name.trim() || !email.trim() || password.length < 8) {
        setErrorMsg('Lengkapi nama, email, dan kata sandi minimal 8 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok.');
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`${apiBaseUrl}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        });
        const json = await res.json();

        if (res.ok && json.success && json.user && json.token) {
          onAuthSuccess({ user: json.user, token: json.token });
          return;
        }
        setErrorMsg(json.message || 'Pendaftaran gagal.');
      } catch {
        setErrorMsg(`Tidak dapat terhubung ke server (${apiBaseUrl}) untuk mendaftar.`);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg('Email dan kata sandi wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${apiBaseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();

      if (res.ok && json.success && json.user && json.token) {
        onAuthSuccess({ user: json.user, token: json.token });
        return;
      }
      setErrorMsg(json.message || 'Email atau kata sandi tidak valid.');
    } catch {
      setErrorMsg(`Tidak dapat terhubung ke server backend (${apiBaseUrl}).`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Navigasi Halaman Auth sesuai Frame Figma */}
      <header className="h-16 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2 font-mono text-[18px] font-bold">
              <span className="text-[#2563EB]">&gt;_</span>
              <span className="text-[#0F172A]">TraceLogic</span>
            </div>
            <span className="hidden text-[14px] font-medium text-[#475569] sm:inline">
              Katalog Kelas
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-[14px] text-[#475569] sm:inline">
              {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrorMsg('');
              }}
              className="rounded-[8px] border border-[#E2E8F0] bg-white px-6 py-1.5 text-[14px] font-semibold text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              {mode === 'login' ? 'Daftar' : 'Masuk'}
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama 2 Kolom (Form di atas saat Mobile, 2 Kolom di Desktop) */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-8 px-4 py-6 sm:gap-12 sm:px-8 sm:py-12 lg:grid-cols-12">
        {/* Kolom Kiri: Hero & Cuplikan / Langkah */}
        <section className="order-2 space-y-6 sm:space-y-8 lg:order-1 lg:col-span-6">
          {mode === 'login' ? (
            <>
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#2563EB]">
                  BELAJAR DENGAN TRACELOGIC
                </p>
                <h1 className="mt-3 text-[36px] font-extrabold leading-[1.25] text-[#0F172A] sm:text-[40px]">
                  Lanjutkan perjalanan logikamu.
                </h1>
                <p className="mt-4 max-w-lg text-[16px] leading-[29px] text-[#475569]">
                  Pahami konsep, telusuri eksekusi, dan lihat perkembangan
                  belajarmu dalam satu tempat.
                </p>
              </div>

              {/* Cuplikan Kode (#1E293B) */}
              <div>
                <div className="overflow-hidden rounded-[12px] bg-[#1E293B]">
                  <div className="border-b border-[#334155] px-6 py-3.5 font-mono text-[12px] font-medium text-[#CBD5E1]">
                    main.c
                  </div>
                  <pre className="p-6 font-mono text-[15px] leading-[29px] text-[#E2E8F0]">
                    {`int main() {\n    int langkah = 1;\n    langkah = langkah + 1;\n    printf("%d", langkah);\n}`}
                  </pre>
                </div>
                <span className="mt-4 inline-block rounded-[6px] bg-[#E2E8F0] px-4 py-1 text-[12px] font-semibold text-[#0F172A]">
                  Keluaran: 2
                </span>
              </div>

              {/* Daftar 01 - 03 */}
              <div className="space-y-4 pt-2">
                {[
                  ['01', 'Baca modul sesuai levelmu'],
                  ['02', 'Latih logika baris demi baris'],
                  ['03', 'Pantau nilai dan progres belajar'],
                ].map(([num, label]) => (
                  <div key={num} className="flex items-center gap-4">
                    <span className="font-mono text-[13px] font-medium text-[#2563EB]">
                      {num}
                    </span>
                    <span className="text-[15px] font-medium text-[#475569]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#2563EB]">
                  AKUN SISWA TRACELOGIC
                </p>
                <h1 className="mt-3 text-[36px] font-extrabold leading-[1.25] text-[#0F172A] sm:text-[40px]">
                  Mulai dari satu baris pertama.
                </h1>
                <p className="mt-4 max-w-lg text-[16px] leading-[29px] text-[#475569]">
                  Buat akun untuk menyimpan progres, mengerjakan latihan, dan
                  mengikuti perkembangan kemampuanmu.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  ['01', 'Pilih kelasmu', 'C, C++, PHP, Java, atau Python.'],
                  [
                    '02',
                    'Pahami alur program',
                    'Pelajari materi dan telusuri setiap langkah.',
                  ],
                  [
                    '03',
                    'Lihat perkembanganmu',
                    'Nilai latihan dan progres tersimpan di akunmu.',
                  ],
                ].map(([num, title, desc]) => (
                  <div
                    key={num}
                    className="flex items-start gap-5 rounded-[12px] border border-[#E2E8F0] bg-white p-5"
                  >
                    <span className="font-mono text-[14px] font-medium text-[#2563EB]">
                      {num}
                    </span>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#0F172A]">
                        {title}
                      </h3>
                      <p className="mt-1 text-[14px] text-[#475569]">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[12px] bg-[#EFF6FF] p-5">
                <p className="text-[14px] font-semibold text-[#2563EB]">
                  Satu akun untuk seluruh perjalanan belajar.
                </p>
                <p className="mt-1 text-[14px] text-[#475569]">
                  Mulai dari dasar, lanjutkan sesuai kemampuanmu.
                </p>
              </div>
            </>
          )}
        </section>

        {/* Kolom Kanan: Kartu Formulir Masuk / Daftar */}
        <section className="order-1 lg:order-2 lg:col-span-6 lg:pl-8">
          <form
            onSubmit={handleSubmit}
            className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-8"
          >
            <h2 className="text-[28px] font-extrabold text-[#0F172A] sm:text-[30px]">
              {mode === 'login' ? 'Masuk ke akunmu' : 'Daftar sebagai siswa'}
            </h2>
            <p className="mt-2 text-[14px] text-[#475569]">
              {mode === 'login'
                ? 'Gunakan email dan kata sandi yang terdaftar.'
                : 'Lengkapi data untuk mulai belajar di TraceLogic.'}
            </p>

            <div className="mt-6 space-y-5">
              {mode === 'register' && (
                <div>
                  <label className="block text-[14px] font-semibold text-[#0F172A]">
                    Nama lengkap
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="mt-2 h-12 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-[14px] text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[14px] font-semibold text-[#0F172A]">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-2 h-12 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-[14px] text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[14px] font-semibold text-[#0F172A]">
                  Kata sandi
                </label>
                <div className="relative mt-2">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'login' ? 'Masukkan kata sandi' : 'Buat kata sandi'
                    }
                    className="h-12 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 pr-24 text-[14px] text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-[#2563EB]"
                  >
                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </div>
                {mode === 'register' && (
                  <p className="mt-1.5 text-[12px] text-[#64748B]">
                    Gunakan minimal 8 karakter.
                  </p>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-[14px] font-semibold text-[#0F172A]">
                    Konfirmasi kata sandi
                  </label>
                  <div className="relative mt-2">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      className="h-12 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 pr-24 text-[14px] text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-[#2563EB]"
                    >
                      {showConfirmPassword ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'login' ? (
                <div className="flex items-center justify-between text-[14px]">
                  <label className="flex cursor-pointer items-center gap-2 text-[#475569]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-[18px] w-[18px] rounded-[4px] border-[#E2E8F0] accent-[#2563EB]"
                    />
                    <span>Ingat saya</span>
                  </label>
                  <span className="cursor-pointer font-semibold text-[#2563EB]">
                    Lupa kata sandi?
                  </span>
                </div>
              ) : (
                <p className="text-[12px] leading-[19px] text-[#475569]">
                  Dengan mendaftar, kamu menyetujui Ketentuan Penggunaan dan
                  Kebijakan Privasi TraceLogic.
                </p>
              )}

              {errorMsg && (
                <div className="rounded-[8px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] font-medium text-[#D97706]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-[8px] bg-[#2563EB] text-[14px] font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                  ? 'Masuk'
                  : 'Buat akun siswa'}
              </button>
            </div>

            <div className="my-6 h-px bg-[#E2E8F0]" />

            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#475569]">
                {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setErrorMsg('');
                }}
                className="font-semibold text-[#2563EB]"
              >
                {mode === 'login' ? 'Daftar sebagai siswa' : 'Masuk'}
              </button>
            </div>

            {mode === 'login' && (
              <div className="mt-5 rounded-[8px] bg-[#EFF6FF] p-3.5 text-[12px] leading-[19px] text-[#475569]">
                <p>Siswa dan admin masuk melalui halaman yang sama.</p>
                <p>Dashboard ditampilkan sesuai peran akun.</p>
              </div>
            )}
          </form>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-6 text-[12px] text-[#64748B] sm:px-8">
        <span>© TraceLogic · Belajar logika, satu langkah setiap hari.</span>
        <span>Privasi · Ketentuan</span>
      </footer>
    </div>
  );
}
