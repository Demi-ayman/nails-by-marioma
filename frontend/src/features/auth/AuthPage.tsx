import React, { useEffect, useState } from 'react';
import { Sparkles, Globe, Phone, Lock, User as UserIcon } from 'lucide-react';
import { api, HealthResponse } from '../../shared/api/client';
import { useI18n } from '../../shared/i18n/I18nContext';
import { useAuth } from './AuthContext';

export const AuthPage: React.FC = () => {
  const { t, lang, toggleLang } = useI18n();
  const { setSession } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const auth =
        mode === 'login'
          ? await api.login(phoneNumber, password)
          : await api.registerClient(fullName, phoneNumber, password);
      setSession(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#fff5f7] via-[#fdf8f7] to-[#f7e9ef]">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/80 border border-rose-200 shadow-xs">
            <span className={`w-2 h-2 rounded-full ${health ? 'bg-emerald-500' : 'bg-rose-400'}`} />
            <span>{health ? `${t('apiConnected')} (${health.databaseProvider})` : t('apiOffline')}</span>
          </div>
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-rose-500" />
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-rose-200/40 border border-rose-100 p-7">
          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-400 to-pink-600 text-white mx-auto mb-3 flex items-center justify-center shadow-lg shadow-rose-300/50">
              <Sparkles className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#2a1f24]">{t('brand')}</h1>
            <p className="text-sm text-rose-900/60 mt-1">{t('tagline')}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-rose-50 mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className={`py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-rose-700 shadow-xs' : 'text-rose-900/60 hover:text-rose-800'
              }`}
            >
              {t('login')}
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(null); }}
              className={`py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-rose-700 shadow-xs' : 'text-rose-900/60 hover:text-rose-800'
              }`}
            >
              {t('register')}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-semibold text-[#2a1f24] mb-1.5">{t('fullName')}</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-rose-400 absolute top-3.5 start-3.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('namePlaceholder')}
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-rose-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-[#2a1f24] mb-1.5">{t('whatsappPhone')}</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-rose-400 absolute top-3.5 start-3.5" />
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={t('phonePlaceholder')}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-rose-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none text-sm text-start"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2a1f24] mb-1.5">{t('password')}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-rose-400 absolute top-3.5 start-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-rose-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold text-sm shadow-md shadow-rose-300/50 transition disabled:opacity-60 cursor-pointer"
            >
              {submitting ? '...' : mode === 'login' ? t('signInBtn') : t('createAccountBtn')}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-rose-100 text-xs text-rose-900/60 space-y-1.5">
            <p className="font-bold text-rose-900/80">{t('devQuickCredentials')}:</p>
            <div className="flex items-center justify-between bg-rose-50/70 px-3 py-1.5 rounded-lg">
              <span>Admin (Marioma)</span>
              <button
                type="button"
                onClick={() => { setMode('login'); setPhoneNumber('01000000002'); setPassword('Marioma@1234'); }}
                className="font-mono text-rose-700 underline cursor-pointer"
                dir="ltr"
              >
                01000000002 / Marioma@1234
              </button>
            </div>
            <div className="flex items-center justify-between bg-rose-50/70 px-3 py-1.5 rounded-lg">
              <span>Super Admin</span>
              <button
                type="button"
                onClick={() => { setMode('login'); setPhoneNumber('01000000001'); setPassword('Super@1234'); }}
                className="font-mono text-rose-700 underline cursor-pointer"
                dir="ltr"
              >
                01000000001 / Super@1234
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
