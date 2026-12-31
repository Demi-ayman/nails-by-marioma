import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  Users,
  Wallet,
  Settings,
  LogOut,
  Sparkles,
  Globe,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  MessageCircle,
  ShieldCheck
} from 'lucide-react';
import { api, buildWhatsAppLink, UserSummary } from '../../shared/api/client';
import { useI18n } from '../../shared/i18n/I18nContext';
import { useAuth } from '../auth/AuthContext';

type AdminTab = 'appointments' | 'clients' | 'payments' | 'settings';

export const AdminLayout: React.FC = () => {
  const { t, lang, toggleLang } = useI18n();
  const { user, logout } = useAuth();

  const [tab, setTab] = useState<AdminTab>('appointments');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [clients, setClients] = useState<UserSummary[]>([]);
  const [staff, setStaff] = useState<UserSummary[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add client form
  const [showAddClient, setShowAddClient] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientPass, setClientPass] = useState('');

  // Add staff form (SuperAdmin only)
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPass, setStaffPass] = useState('');
  const [staffRole, setStaffRole] = useState<2 | 3>(2);

  const isSuperAdmin = user?.role === 'SuperAdmin';

  const loadClients = () => api.getClients().then(setClients).catch(() => {});
  const loadStaff = () => {
    if (isSuperAdmin) api.getStaff().then(setStaff).catch(() => {});
  };

  useEffect(() => {
    if (tab === 'clients') loadClients();
    if (tab === 'settings' && isSuperAdmin) loadStaff();
  }, [tab, isSuperAdmin]);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.createClient(clientName, clientPhone, clientPass || undefined);
      setClientName('');
      setClientPhone('');
      setClientPass('');
      setShowAddClient(false);
      await loadClients();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Error');
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.createStaff(staffName, staffPhone, staffPass, staffRole);
      setStaffName('');
      setStaffPhone('');
      setStaffPass('');
      await loadStaff();
      setFeedback(lang === 'ar' ? 'تمت إضافة العضو بنجاح' : 'Staff member added successfully');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Error');
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'appointments', label: t('navAppointments'), icon: CalendarDays },
    { id: 'clients', label: t('navClients'), icon: Users },
    { id: 'payments', label: t('navPayments'), icon: Wallet },
    { id: 'settings', label: t('navSettings'), icon: Settings }
  ];

  return (
    <div className="min-h-screen flex bg-[#fdf8f7] text-[#2a1f24]">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } transition-all duration-200 bg-white border-e border-rose-100 flex flex-col justify-between sticky top-0 h-screen shrink-0`}
      >
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-rose-100">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400 to-pink-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              {sidebarOpen && (
                <div className="truncate">
                  <div className="font-extrabold text-sm leading-tight">{t('brand')}</div>
                  <div className="text-[11px] text-rose-500 font-semibold">
                    {isSuperAdmin ? t('roleSuperAdmin') : t('roleAdmin')}
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? t('collapseSidebar') : t('expandSidebar')}
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-50 cursor-pointer"
            >
              {sidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
            </button>
          </div>

          <nav className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setTab(item.id); setFeedback(null); }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-200'
                      : 'text-[#2a1f24]/75 hover:bg-rose-50 hover:text-rose-700'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-rose-100 space-y-2">
          <button
            onClick={toggleLang}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
          >
            <Globe className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>{lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}</span>}
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-900/70 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>{t('logout')}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content (Full-Screen Friendly) */}
      <main className="flex-1 min-w-0 p-5 md:p-7">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold">
              {navItems.find((i) => i.id === tab)?.label}
            </h2>
            <p className="text-xs text-rose-900/55 mt-0.5">
              {user?.fullName} • <span dir="ltr">{user?.phoneNumber}</span>
            </p>
          </div>
          {tab === 'clients' && (
            <button
              onClick={() => setShowAddClient((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t('addClient')}
            </button>
          )}
        </header>

        {feedback && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
            {feedback}
          </div>
        )}

        {/* 1. APPOINTMENTS (Main Page) */}
        {tab === 'appointments' && (
          <div className="bg-white rounded-3xl border border-rose-100 p-8 shadow-sm min-h-[75vh] flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
              <CalendarDays className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold mb-2">{t('appointmentsReadyTitle')}</h3>
            <p className="text-sm text-rose-900/65 max-w-lg leading-relaxed">{t('appointmentsReadyDesc')}</p>
          </div>
        )}

        {/* 2. CLIENTS (Live in Step 1) */}
        {tab === 'clients' && (
          <div className="space-y-4">
            {showAddClient && (
              <form
                onSubmit={handleAddClient}
                className="bg-white rounded-2xl border border-rose-200 p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-bold mb-1">{t('fullName')}</label>
                  <input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={t('namePlaceholder')}
                    className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('whatsappPhone')}</label>
                  <input
                    required
                    dir="ltr"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="010xxxxxxxx"
                    className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('password')} (اختياري)</label>
                  <input
                    value={clientPass}
                    onChange={(e) => setClientPass(e.target.value)}
                    placeholder="آخر 6 أرقام تلقائياً"
                    className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold cursor-pointer"
                  >
                    {t('save')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddClient(false)}
                    className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-sm font-bold cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-3xl border border-rose-100 overflow-hidden shadow-sm">
              {clients.length === 0 ? (
                <div className="p-10 text-center text-sm text-rose-900/60">{t('noClientsYet')}</div>
              ) : (
                <div className="divide-y divide-rose-100">
                  {clients.map((c) => (
                    <div key={c.id} className="p-4 flex items-center justify-between gap-4 hover:bg-rose-50/40">
                      <div>
                        <div className="font-bold text-sm">{c.fullName}</div>
                        <div className="text-xs text-rose-900/55 font-mono" dir="ltr">+{c.phoneNumber}</div>
                      </div>
                      <a
                        href={buildWhatsAppLink(c.phoneNumber, `أهلاً ${c.fullName} 💅 — Nails by Marioma`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold"
                      >
                        <MessageCircle className="w-4 h-4" />
                        {t('whatsapp')}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. PAYMENTS */}
        {tab === 'payments' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: t('cash'), value: '0 EGP', color: 'from-emerald-50 to-white border-emerald-100' },
                { label: t('instapay'), value: '0 EGP', color: 'from-purple-50 to-white border-purple-100' },
                { label: t('wallet'), value: '0 EGP', color: 'from-amber-50 to-white border-amber-100' }
              ].map((card) => (
                <div key={card.label} className={`p-5 rounded-2xl bg-gradient-to-br ${card.color} border shadow-xs`}>
                  <div className="text-xs font-bold text-rose-900/60">{card.label}</div>
                  <div className="text-2xl font-extrabold mt-2">{card.value}</div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-3xl border border-rose-100 p-8 text-center">
              <h3 className="font-extrabold text-base mb-1">{t('paymentsReadyTitle')}</h3>
              <p className="text-sm text-rose-900/60">{t('paymentsReadyDesc')}</p>
            </div>
          </div>
        )}

        {/* 4. SETTINGS (Includes live SuperAdmin Staff Management) */}
        {tab === 'settings' && (
          <div className="space-y-6">
            {isSuperAdmin && (
              <div className="bg-white rounded-3xl border border-rose-100 p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-rose-600" />
                  <h3 className="font-extrabold text-base">{t('staffManagement')}</h3>
                </div>

                <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-bold mb-1">{t('fullName')}</label>
                    <input
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">{t('whatsappPhone')}</label>
                    <input
                      required
                      dir="ltr"
                      value={staffPhone}
                      onChange={(e) => setStaffPhone(e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">{t('password')}</label>
                    <input
                      required
                      type="password"
                      value={staffPass}
                      onChange={(e) => setStaffPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">{t('roleLabel')}</label>
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(Number(e.target.value) as 2 | 3)}
                      className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm bg-white"
                    >
                      <option value={2}>Admin</option>
                      <option value={3}>SuperAdmin</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
                  >
                    {t('addStaff')}
                  </button>
                </form>

                <div className="divide-y divide-rose-100 border-t border-rose-100">
                  {staff.map((s) => (
                    <div key={s.id} className="py-3 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-bold">{s.fullName}</span>{' '}
                        <span className="text-xs text-rose-900/50 font-mono" dir="ltr">+{s.phoneNumber}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700">
                        {s.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
