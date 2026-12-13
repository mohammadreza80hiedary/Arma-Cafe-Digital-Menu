import React, { useCallback, useEffect, useState } from 'react';
import { AdminDashboardPage } from './components/admin/AdminDashboardPage.tsx';
import { CustomerMenuPage } from './components/customer/CustomerMenuPage.tsx';
import { fetchMenu } from './services/api.ts';
import type { MenuData } from './types/menu.ts';

function isDashboardPath(): boolean {
  const p = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return (
    p === '/dashboard' ||
    p === '/admin' ||
    p === '/admin.html' ||
    window.location.hash === '#dashboard'
  );
}

export default function App() {
  const [isDashboard, setIsDashboard] = useState<boolean>(isDashboardPath);
  const [menu, setMenu] = useState<MenuData>({ categories: [], items: [] });
  const [loading, setLoading] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const loadLatestMenu = useCallback(async () => {
    try {
      const data = await fetchMenu();
      setMenu(data);
    } catch {
      showToast('خطا در ارتباط با سرور برای دریافت منو');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadLatestMenu();
  }, [loadLatestMenu]);

  useEffect(() => {
    const onPop = () => {
      const nextIsDash = isDashboardPath();
      setIsDashboard(nextIsDash);
      if (!nextIsDash) {
        void loadLatestMenu();
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [loadLatestMenu]);

  const navigateToCustomer = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsDashboard(false);
    void loadLatestMenu();
  }, [loadLatestMenu]);

  return (
    <>
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-[100] -translate-x-1/2 rounded-full border border-[#20B2B2] bg-[#07353A] px-5 py-2.5 text-xs font-bold text-white shadow-[0_12px_30px_rgba(7,53,58,0.3)]"
        >
          {toastMsg}
        </div>
      )}

      {isDashboard ? (
        <AdminDashboardPage
          menu={menu}
          onMenuUpdated={(next) => setMenu(next)}
          onNavigateCustomer={navigateToCustomer}
          onShowToast={showToast}
        />
      ) : (
        <CustomerMenuPage
          menu={menu}
          loading={loading}
          onShowToast={showToast}
        />
      )}
    </>
  );
}
