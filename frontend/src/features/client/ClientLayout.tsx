import React, { useState } from 'react';
import { CalendarPlus, Clock, Globe, LogOut, Sparkles } from 'lucide-react';
import { useI18n } from '../../shared/i18n/I18nContext';
import { useAuth } from '../auth/AuthContext';

export const ClientLayout: React.FC = () => {
  const { t, lang, toggleLang } = useI18n();
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<'book' | 'mine'>('book');

  return (
    <div className="min-h-screen bg-[#fdf8f7] text-[#2a1f24]">
      <header className="bg-white border-b border-rose-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400 to-pink-600 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm">{t('brand')}</div>
              <div className="text-[11px] text-rose-900/60">{user?.fullName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-bold hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t('logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTab('book')}
            className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              tab === 'book'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-transparent shadow-md shadow-rose-200'
                : 'bg-white border-rose-100 text-rose-900/70 hover:bg-rose-50'
            }`}
          >
            <CalendarPlus className="w-5 h-5" />
            {t('clientBookTab')}
          </button>
          <button
            onClick={() => setTab('mine')}
            className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              tab === 'mine'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-transparent shadow-md shadow-rose-200'
                : 'bg-white border-rose-100 text-rose-900/70 hover:bg-rose-50'
            }`}
          >
            <Clock className="w-5 h-5" />
            {t('clientMyBookingsTab')}
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-rose-100 p-8 text-center shadow-sm">
          <h2 className="text-lg font-extrabold mb-2">{t('clientWelcome')}</h2>
          <p className="text-sm text-rose-900/65 max-w-lg mx-auto leading-relaxed">
            {tab === 'book' ? t('clientBookDesc') : t('clientMyBookingsDesc')}
          </p>
        </div>
      </main>
    </div>
  );
};
