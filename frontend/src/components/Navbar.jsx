import React from 'react';
import { LogOut } from 'lucide-react';

// [LOKASI EDIT: Komponen Navigasi Atas (Navbar) Sesuai Figma]
export default function Navbar({
  user,
  activeTab = 'catalog', // 'catalog' | 'workspace' | 'admin'
  activeCourse,
  completedCount = 0,
  totalCount = 0,
  onNavigate,
  onOpenLogs,
  onLogout,
}) {
  const isAdmin = user?.role === 'admin';
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const navItems = isAdmin
    ? [
        { key: 'admin', label: 'Ringkasan' },
        { key: 'catalog', label: 'Konten Belajar' },
      ]
    : [
        { key: 'dashboard', label: 'Dashboard' },
        { key: 'catalog', label: 'Katalog Kelas' },
        { key: 'logs', label: 'Nilai Saya' },
        ...(activeCourse ? [{ key: 'workspace', label: activeCourse.language_name }] : []),
      ];

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        {/* Kiri: Brand & Tab Navigasi */}
        <div className="flex h-full items-center gap-8">
          <button
            type="button"
            onClick={() => onNavigate(isAdmin ? 'admin' : 'dashboard')}
            className="flex items-center gap-2 font-mono text-[18px] font-bold"
          >
            <span className="text-[#2563EB]">&gt;_</span>
            <span className="text-[#0F172A]">TraceLogic</span>
          </button>

          <nav className="flex h-full items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  className={`relative flex h-full items-center text-[14px] transition ${
                    isActive
                      ? 'font-semibold text-[#2563EB]'
                      : 'font-medium text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tengah: Progress Bar Kelas Aktif (Saat Siswa di Ruang Belajar) */}
        {!isAdmin && activeCourse && activeTab === 'workspace' && (
          <div className="hidden max-w-xs flex-1 items-center gap-3 md:flex">
            <div className="h-2 flex-1 overflow-hidden rounded-[4px] bg-[#F1F5F9]">
              <div
                className="h-full rounded-[4px] bg-[#2563EB] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-mono text-[12px] font-medium text-[#475569]">
              {completedCount}/{totalCount} ({progressPercent}%)
            </span>
          </div>
        )}

        {/* Kanan: Badge Peran, Nama User, attempt_logs, & Keluar */}
        <div className="flex items-center gap-3">
          {!isAdmin && (
            <button
              type="button"
              onClick={onOpenLogs}
              className="rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              attempt_logs
            </button>
          )}

          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="rounded-[6px] bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
              {isAdmin ? 'Admin' : 'Siswa'}
            </span>
            <span className="text-[14px] font-semibold text-[#0F172A]">
              {user?.name || 'Mahasiswa Praktikum'}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#475569] transition hover:border-rose-300 hover:text-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
