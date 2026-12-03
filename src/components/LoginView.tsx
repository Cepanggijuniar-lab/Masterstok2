import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Moon, Sun, UserCheck, UserPlus, Warehouse } from 'lucide-react';
import { AuthUser, WarehouseState, normalizeUserId } from '../types/inventory';
import { apiFetch } from '../utils/apiClient';

interface LoginViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onAuthenticated: (token: string, user: AuthUser, warehouse?: WarehouseState) => void;
}

const DEMO_ACCOUNTS = [
  { userId: 'admin', password: '1234', label: 'Admin Gudang' },
  { userId: 'staff_gudang', password: '1234', label: 'Staff Gudang' },
  { userId: 'dapur_prep', password: '1234', label: 'Dapur Prep' },
];

export const LoginView: React.FC<LoginViewProps> = ({
  darkMode,
  onToggleDarkMode,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Staff Gudang');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userNotFoundPrompt, setUserNotFoundPrompt] = useState(false);

  async function submitAuth(targetMode: 'login' | 'register') {
    setError('');
    setUserNotFoundPrompt(false);
    setLoading(true);
    try {
      const endpoint = targetMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const cleanId = normalizeUserId(userId);
      const body =
        targetMode === 'login'
          ? { userId: cleanId, password }
          : { userId: cleanId, password, role };

      const res = await apiFetch<{
        token?: string;
        user?: AuthUser;
        warehouse?: WarehouseState;
        error?: string;
        code?: string;
      }>(endpoint, {
        method: 'POST',
        body,
      });
      if (!res.ok || !res.data.token || !res.data.user) {
        setError(res.data.error || 'Autentikasi gagal.');
        if (targetMode === 'login' && res.data.code === 'USER_NOT_FOUND') {
          setUserNotFoundPrompt(true);
        }
        return;
      }
      onAuthenticated(res.data.token, res.data.user, res.data.warehouse);
    } catch {
      setError('Gagal memproses login. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitAuth(mode);
  }

  async function handleQuickLogin(demoUserId: string, demoPassword: string) {
    setUserId(demoUserId);
    setPassword(demoPassword);
    setError('');
    setUserNotFoundPrompt(false);
    setLoading(true);
    try {
      const res = await apiFetch<{
        token?: string;
        user?: AuthUser;
        warehouse?: WarehouseState;
        error?: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: { userId: demoUserId, password: demoPassword },
      });
      if (!res.ok || !res.data.token || !res.data.user) {
        setError(res.data.error || 'Login demo gagal.');
        return;
      }
      onAuthenticated(res.data.token, res.data.user, res.data.warehouse);
    } catch {
      setError('Gagal memproses login demo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <header className="flex items-center justify-between gap-6 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#1B365D] text-white flex items-center justify-center shrink-0">
            <Warehouse className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-sm sm:text-base tracking-tight whitespace-nowrap truncate">
            MASTER STOK GUDANG CENTRAL
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#1B365D] text-white">
            <div className="space-y-4">
              <p className="text-xs font-medium text-sky-200">
                Sistem Inventaris Gudang &amp; Dapur Real-Time
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-balance">
                Auto Pack &amp; Auto Gramasi / Porsi
              </h1>
              <p className="text-sm text-slate-200 leading-relaxed">
                Pantau stok masuk, stok keluar eceran maupun utuh, preparean dapur otomatis, order
                stok menipis, scan foto nota AI OCR, dan ekspor WPS/Excel/Gambar WA.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 space-y-3">
              <div className="text-xs font-semibold text-sky-100">
                Akun Demo Siap Pakai (Klik untuk Masuk)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.userId}
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickLogin(acc.userId, acc.password)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-colors disabled:opacity-60"
                  >
                    <div>
                      <div className="text-sm font-semibold font-mono-num">{acc.userId}</div>
                      <div className="text-xs text-sky-200">{acc.label}</div>
                    </div>
                    <span className="text-xs font-mono-num text-sky-100">pw: {acc.password}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="lg:col-span-7 p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-center">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setUserNotFoundPrompt(false);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Masuk Akun</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setUserNotFoundPrompt(false);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Akun Baru</span>
              </button>
            </div>

            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-1">
              {mode === 'login' ? 'Login Pengguna Gudang & Dapur' : 'Daftarkan User ID Baru'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              {mode === 'login'
                ? 'Setiap transaksi stok tercatat otomatis atas nama User ID Anda.'
                : 'Buat akun operator baru agar riwayat aktivitas tercatat terpisah per user.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  User ID
                </label>
                <input
                  type="text"
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Contoh: admin, staff_gudang, atau nama_anda"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-sky-500"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Divisi / Peran
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-sky-500"
                  >
                    <option value="Admin Gudang">Admin Gudang</option>
                    <option value="Staff Gudang">Staff Gudang</option>
                    <option value="Dapur Prep">Dapur Prep</option>
                    <option value="Supervisor Operasional">Supervisor Operasional</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password (minimal 4 karakter)"
                    className="w-full min-h-[44px] px-3.5 py-2.5 pr-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-2">
                  <div>{error}</div>
                  {userNotFoundPrompt && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setMode('register');
                        if (password.length >= 4 && normalizeUserId(userId).length >= 2) {
                          submitAuth('register');
                        } else {
                          setError('Lengkapi Password minimal 4 karakter lalu klik Buat Akun & Masuk.');
                          setUserNotFoundPrompt(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B365D] hover:bg-[#142947] dark:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Daftarkan &amp; Masuk dengan ID &ldquo;{normalizeUserId(userId)}&rdquo;</span>
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B365D] hover:bg-[#142947] dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-sm transition-colors disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {loading
                    ? 'Memproses...'
                    : mode === 'login'
                    ? 'Masuk ke Sistem Gudang'
                    : 'Buat Akun & Masuk'}
                </span>
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        MASTER STOK GUDANG CENTRAL · Auto Pack, Auto Gramasi/Porsi &amp; Sinkronisasi Real-Time
      </footer>
    </div>
  );
};
