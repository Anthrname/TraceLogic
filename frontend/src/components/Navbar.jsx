import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';

// [LOKASI EDIT: Komponen Navigasi Atas (Navbar) Responsif Desktop & Mobile]
export default function Navbar({
  user,
  activeTab = 'catalog', // 'dashboard' | 'catalog' | 'workspace' | 'admin'
  activeCourse,
  completedCount = 0,
  totalCount = 0,
  onNavigate,
  onOpenLogs,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const handleNavClick = (key) => {
    setMobileMenuOpen(false);
    onNavigate(key);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        {/* Kiri: Brand & Tab Navigasi Desktop */}
        <div className="flex h-full items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={() => handleNavClick(isAdmin ? 'admin' : 'dashboard')}
            className="flex items-center gap-2 font-mono text-[17px] font-bold sm:text-[18px]"
          >
            <span className="text-[#2563EB]">&gt;_</span>
            <span className="text-[#0F172A]">TraceLogic</span>
          </button>

          <nav className="hidden h-full items-center gap-5 md:flex lg:gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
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

        {/* Tengah: Progress Bar Kelas Aktif (Desktop) */}
        {!isAdmin && activeCourse && activeTab === 'workspace' && (
          <div className="hidden max-w-xs flex-1 items-center gap-3 lg:flex">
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

        {/* Kanan: Badge Peran, Nama User, attempt_logs, Keluar, & Hamburger Mobile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {!isAdmin && (
            <button
              type="button"
              onClick={onOpenLogs}
              className="hidden rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 font-mono text-[12px] font-medium text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB] sm:inline-block"
            >
              attempt_logs
            </button>
          )}

          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded-[6px] bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
              {isAdmin ? 'Admin' : 'Siswa'}
            </span>
            <span className="max-w-[130px] truncate text-[14px] font-semibold text-[#0F172A]">
              {user?.name || 'Mahasiswa Praktikum'}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#475569] transition hover:border-rose-300 hover:text-rose-600 sm:px-3"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="inline-flex items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-white p-1.5 text-[#0F172A] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile (< md) */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden">
          <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="rounded-[6px] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                {isAdmin ? 'Admin' : 'Siswa'}
              </span>
              <span className="text-[13px] font-semibold text-[#0F172A]">
                {user?.name || 'Mahasiswa Praktikum'}
              </span>
            </div>
            {!isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogs();
                }}
                className="rounded-[6px] border border-[#E2E8F0] px-2.5 py-1 font-mono text-[11px] font-medium text-[#0F172A]"
              >
                attempt_logs
              </button>
            )}
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
                  className={`rounded-[8px] px-3 py-2 text-left text-[13px] transition ${
                    isActive
                      ? 'bg-[#EFF6FF] font-semibold text-[#2563EB]'
                      : 'font-medium text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {!isAdmin && activeCourse && activeTab === 'workspace' && (
            <div className="mt-3 border-t border-[#E2E8F0] pt-2.5">
              <div className="mb-1 flex justify-between text-[11px] font-medium text-[#64748B]">
                <span>Progres {activeCourse.language_name}</span>
                <span>
                  {completedCount}/{totalCount} ({progressPercent}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[#F1F5F9]">
                <div
                  className="h-full rounded-[4px] bg-[#2563EB]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
