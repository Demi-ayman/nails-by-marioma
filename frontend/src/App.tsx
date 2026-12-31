import React from 'react';
import { I18nProvider } from './shared/i18n/I18nContext';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { AuthPage } from './features/auth/AuthPage';
import { AdminLayout } from './features/admin/AdminLayout';
import { ClientLayout } from './features/client/ClientLayout';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdf8f7] text-rose-500 font-bold">
        Nails by Marioma...
      </div>
    );
  }

  if (!user) return <AuthPage />;
  if (user.role === 'Admin' || user.role === 'SuperAdmin') return <AdminLayout />;
  return <ClientLayout />;
};

export const App: React.FC = () => (
  <I18nProvider>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </I18nProvider>
);

export default App;
