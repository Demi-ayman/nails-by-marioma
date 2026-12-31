import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'ar' | 'en';

const dictionary = {
  ar: {
    brand: 'Nails by Marioma',
    tagline: 'نظام حجز وإدارة مواعيد الأظافر',
    login: 'تسجيل الدخول',
    register: 'حساب عميلة جديد',
    fullName: 'الاسم الكامل',
    whatsappPhone: 'رقم الواتساب',
    password: 'كلمة المرور',
    signInBtn: 'دخول',
    createAccountBtn: 'إنشاء حساب والمتابعة',
    switchToRegister: 'عميلة جديدة؟ أنشئي حسابك الآن',
    switchToLogin: 'لديكِ حساب بالفعل؟ سجلي الدخول',
    logout: 'تسجيل الخروج',
    navAppointments: 'المواعيد والجدول',
    navClients: 'العميلات',
    navPayments: 'المدفوعات',
    navSettings: 'الإعدادات',
    roleSuperAdmin: 'مطور النظام',
    roleAdmin: 'أدمن — ماريوما',
    roleClient: 'عميلة',
    apiConnected: 'الخادم متصل',
    apiOffline: 'الخادم غير متصل',
    addClient: 'إضافة عميلة جديدة',
    addStaff: 'إضافة أدمن / مطور',
    save: 'حفظ',
    cancel: 'إلغاء',
    whatsapp: 'واتساب',
    noClientsYet: 'لا توجد عميلات مسجلات بعد. أضيفي أول عميلة من الزر بالأعلى.',
    appointmentsReadyTitle: 'شاشة الجدول والمواعيد (الشاشة الرئيسية)',
    appointmentsReadyDesc:
      'الخطوة 1 شغالة بنجاح! في الخطوة 2 سنبني هنا تقسيم مواعيد اليوم (مثل من 8 ص إلى 5 م كل 3 ساعات) مع نسخ ولصق الجدول لباقي الأيام والجدول بملء الشاشة.',
    paymentsReadyTitle: 'متابعة المدفوعات',
    paymentsReadyDesc: 'هنا ستظهر إجماليات المدفوعات مقسمة بين كاش، إنستاباي، والمحفظة الإلكترونية مع فلترة المدفوع وغير المدفوع.',
    cash: 'كاش',
    instapay: 'إنستاباي',
    wallet: 'محفظة',
    clientBookTab: 'حجز موعد جديد',
    clientMyBookingsTab: 'حجوزاتي',
    clientWelcome: 'أهلاً بكِ في Nails by Marioma',
    clientBookDesc: 'هنا ستظهر المواعيد المتاحة فقط (بخصوصية تامة بدون إظهار حجوزات أي عميلة أخرى) مع اختيار طريقة الدفع ورفع صور ديزاين الأظافر.',
    clientMyBookingsDesc: 'هنا ستتابعين مواعيدك القادمة وحالة الحجز وصور الديزاين التي رفعتيها.',
    collapseSidebar: 'تصغير القائمة',
    expandSidebar: 'إظهار القائمة',
    staffManagement: 'إدارة الفريق (صلاحية Super Admin فقط)',
    roleLabel: 'الصلاحية',
    devQuickCredentials: 'حسابات التجربة المحلية (الخطوة 1)',
    phonePlaceholder: '010xxxxxxxx',
    namePlaceholder: 'مثال: سارة أحمد'
  },
  en: {
    brand: 'Nails by Marioma',
    tagline: 'Nail Studio Booking & Schedule System',
    login: 'Sign In',
    register: 'New Client Account',
    fullName: 'Full Name',
    whatsappPhone: 'WhatsApp Number',
    password: 'Password',
    signInBtn: 'Sign In',
    createAccountBtn: 'Create Account & Continue',
    switchToRegister: 'New client? Create your account',
    switchToLogin: 'Already have an account? Sign in',
    logout: 'Sign Out',
    navAppointments: 'Appointments',
    navClients: 'Clients',
    navPayments: 'Payments',
    navSettings: 'Settings',
    roleSuperAdmin: 'Super Admin',
    roleAdmin: 'Admin — Marioma',
    roleClient: 'Client',
    apiConnected: 'API Online',
    apiOffline: 'API Offline',
    addClient: 'Add New Client',
    addStaff: 'Add Admin / Super Admin',
    save: 'Save',
    cancel: 'Cancel',
    whatsapp: 'WhatsApp',
    noClientsYet: 'No clients registered yet. Add your first client above.',
    appointmentsReadyTitle: 'Full-Screen Schedule & Appointments (Main Page)',
    appointmentsReadyDesc:
      'Step 1 is live! In Step 2 we will add Day Partitions (e.g. 8 AM–5 PM every 3h), Copy & Paste Day Schedule, and full-screen appointment management here.',
    paymentsReadyTitle: 'Payments Tracking',
    paymentsReadyDesc: 'Track Paid vs. Unpaid appointments and totals grouped by Cash, InstaPay, and E-Wallet.',
    cash: 'Cash',
    instapay: 'InstaPay',
    wallet: 'Wallet',
    clientBookTab: 'Book Appointment',
    clientMyBookingsTab: 'My Bookings',
    clientWelcome: 'Welcome to Nails by Marioma',
    clientBookDesc: 'Open available time slots will appear here (100% private — never showing other clients), with payment method choice and nail design uploads.',
    clientMyBookingsDesc: 'Track your upcoming appointments, status updates, and uploaded nail inspiration images here.',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    staffManagement: 'Team Management (Super Admin Only)',
    roleLabel: 'Role',
    devQuickCredentials: 'Local Seeded Accounts (Step 1)',
    phonePlaceholder: '010xxxxxxxx',
    namePlaceholder: 'e.g., Sara Ahmed'
  }
} as const;

type TranslationKey = keyof typeof dictionary.ar;

interface I18nContextValue {
  lang: Language;
  dir: 'rtl' | 'ltr';
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('marioma_lang');
    return saved === 'en' ? 'en' : 'ar';
  });

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem('marioma_lang', lang);
  }, [lang, dir]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const t = (key: TranslationKey) => dictionary[lang][key];

  return (
    <I18nContext.Provider value={{ lang, dir, toggleLang, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};
