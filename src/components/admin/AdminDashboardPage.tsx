import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  Star,
  Upload,
} from 'lucide-react';
import {
  UnauthorizedError,
  checkAuth,
  loginAdmin,
  logoutAdmin,
  resetMenuOnServer,
  saveMenu,
  uploadImage,
} from '../../services/api.ts';
import type { MenuCategory, MenuData, MenuItem } from '../../types/menu.ts';
import { formatFaNumber, normalizePersian, toFa } from '../../utils/persian.ts';
import { MenuArtwork } from '../ornaments/MenuArtwork.tsx';
import { BotehJeghehEmblem, CategoryIcon } from '../ornaments/PersianMotifs.tsx';
import { CategoryFormModal } from './CategoryFormModal.tsx';
import { ItemFormModal } from './ItemFormModal.tsx';

interface AdminDashboardPageProps {
  menu: MenuData;
  onMenuUpdated: (next: MenuData) => void;
  onNavigateCustomer: () => void;
  onShowToast: (msg: string) => void;
}

type DashTab = 'items' | 'cats' | 'settings';

export function AdminDashboardPage({
  menu,
  onMenuUpdated,
  onNavigateCustomer,
  onShowToast,
}: AdminDashboardPageProps) {
  const [token, setToken] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  const [password, setPassword] = useState<string>('');
  const [loginBusy, setLoginBusy] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>('');

  const [activeTab, setActiveTab] = useState<DashTab>('items');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemModalOpen, setItemModalOpen] = useState<boolean>(false);
  const [editingCat, setEditingCat] = useState<MenuCategory | null>(null);
  const [catModalOpen, setCatModalOpen] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [busyAction, setBusyAction] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const ok = await checkAuth(null);
      if (active) {
        setAuthenticated(ok);
        setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const item of menu.items) {
      next[item.id] = String(item.price);
    }
    setDraftPrices(next);
  }, [menu.items]);

  const handleAuthError = (err: unknown) => {
    if (err instanceof UnauthorizedError) {
      setToken(null);
      setAuthenticated(false);
    }
    onShowToast(err instanceof Error ? err.message : 'خطا در عملیات');
  };

  const persistMenu = async (nextMenu: MenuData, toastMsg?: string) => {
    setBusyAction(true);
    try {
      const saved = await saveMenu(nextMenu, token);
      onMenuUpdated(saved);
      if (toastMsg) onShowToast(toastMsg);
      return saved;
    } catch (err) {
      handleAuthError(err);
      throw err;
    } finally {
      setBusyAction(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      const nextToken = await loginAdmin(password);
      setToken(nextToken);
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'پسورد اشتباه است.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(token);
    setToken(null);
    setAuthenticated(false);
    onShowToast('از داشبورد خارج شدید');
  };

  const filteredItems = useMemo(() => {
    const q = normalizePersian(searchQuery);
    return menu.items.filter((item) => {
      if (filterCat !== 'all' && item.category !== filterCat) return false;
      if (!q) return true;
      const hay = normalizePersian(
        `${item.nameFa} ${item.subFa} ${item.desc} ${item.badge}`,
      );
      return hay.includes(q);
    });
  }, [menu.items, filterCat, searchQuery]);

  const handleQuickSavePrice = async (item: MenuItem) => {
    const val = Number(draftPrices[item.id]);
    if (!Number.isFinite(val) || val < 0) {
      onShowToast('قیمت معتبر وارد کنید');
      return;
    }
    const nextItems = menu.items.map((i) =>
      i.id === item.id ? { ...i, price: Math.round(val) } : i,
    );
    await persistMenu(
      { categories: menu.categories, items: nextItems },
      `قیمت «${item.nameFa}» ذخیره شد`,
    ).catch(() => {});
  };

  const handleToggleAvailable = async (item: MenuItem) => {
    const nextAvail = item.available === false;
    const nextItems = menu.items.map((i) =>
      i.id === item.id ? { ...i, available: nextAvail } : i,
    );
    await persistMenu(
      { categories: menu.categories, items: nextItems },
      nextAvail ? `«${item.nameFa}» موجود شد` : `«${item.nameFa}» ناموجود شد`,
    ).catch(() => {});
  };

  const handleToggleFeatured = async (item: MenuItem) => {
    const nextFeat = !item.featured;
    const nextItems = menu.items.map((i) =>
      i.id === item.id ? { ...i, featured: nextFeat } : i,
    );
    await persistMenu(
      { categories: menu.categories, items: nextItems },
      nextFeat
        ? `«${item.nameFa}» به پیشنهاد ویژه اضافه شد`
        : `«${item.nameFa}» از پیشنهاد ویژه برداشته شد`,
    ).catch(() => {});
  };

  const handleSaveItem = async (savedItem: MenuItem) => {
    const exists = menu.items.some((i) => i.id === savedItem.id);
    const nextItems = exists
      ? menu.items.map((i) => (i.id === savedItem.id ? savedItem : i))
      : [...menu.items, savedItem];
    await persistMenu(
      { categories: menu.categories, items: nextItems },
      'تغییرات آیتم روی سرور ذخیره شد',
    );
  };

  const handleDeleteItem = async (itemId: string) => {
    const nextItems = menu.items.filter((i) => i.id !== itemId);
    await persistMenu(
      { categories: menu.categories, items: nextItems },
      'آیتم حذف شد',
    );
  };

  const handleSaveCategory = async (savedCat: MenuCategory) => {
    const exists = menu.categories.some((c) => c.id === savedCat.id);
    const nextCats = exists
      ? menu.categories.map((c) => (c.id === savedCat.id ? savedCat : c))
      : [...menu.categories, savedCat];
    await persistMenu(
      { categories: nextCats, items: menu.items },
      'دسته‌بندی روی سرور ذخیره شد',
    );
  };

  const handleDeleteCategory = async (catId: string) => {
    const nextCats = menu.categories.filter((c) => c.id !== catId);
    await persistMenu(
      { categories: nextCats, items: menu.items },
      'دسته‌بندی حذف شد',
    );
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(menu, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'arma-menu-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onShowToast('فایل پشتیبان دانلود شد');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as MenuData;
      if (
        !parsed ||
        !Array.isArray(parsed.categories) ||
        !Array.isArray(parsed.items)
      ) {
        throw new Error('ساختار فایل JSON معتبر نیست.');
      }
      await persistMenu(parsed, 'فایل پشتیبان با موفقیت بازیابی شد');
    } catch (err) {
      onShowToast(
        err instanceof Error ? err.message : 'خطا در خواندن فایل پشتیبان',
      );
    }
  };

  const handleResetDefault = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setBusyAction(true);
    try {
      const fresh = await resetMenuOnServer(token);
      onMenuUpdated(fresh);
      setConfirmReset(false);
      onShowToast('منوی پیش‌فرض بازیابی شد');
    } catch (err) {
      handleAuthError(err);
    } finally {
      setBusyAction(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(155deg,#22B5B5_0%,#138589_48%,#07353A_100%)] text-white">
        <div className="text-sm font-bold">در حال بررسی دسترسی...</div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(155deg,#22B5B5_0%,#138589_48%,#07353A_100%)] p-5">
        <div className="w-full max-w-[410px] rounded-[26px] bg-white p-7 text-center shadow-[0_26px_64px_rgba(7,53,58,0.35)]">
          <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(145deg,#20B2B2_0%,#0B4B52_100%)] text-white">
            <BotehJeghehEmblem className="h-11 w-9" />
          </div>

          <h1 className="text-xl font-black text-[#07353A]">
            داشبورد مدیریت کافه آرما
          </h1>
          <p className="mt-1 mb-5 text-xs text-[#486367]">
            برای تغییر قیمت‌ها، موجودی و عکس‌ها پسورد را وارد کنید
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-right">
              <label
                htmlFor="dash-pass"
                className="mb-1.5 block text-xs font-bold text-[#07353A]"
              >
                پسورد داشبورد
              </label>
              <input
                id="dash-pass"
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border border-[#0B4B52]/18 bg-[#FAFCFC] px-4 py-2.5 text-center text-base font-extrabold tracking-widest text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full cursor-pointer rounded-xl bg-[linear-gradient(135deg,#20B2B2_0%,#148A8C_100%)] py-2.5 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loginBusy ? 'در حال ورود...' : 'ورود به داشبورد'}
            </button>

            {loginError && (
              <div className="rounded-xl bg-[#FDEEEE] px-3 py-2 text-xs font-bold text-[#C53030]">
                {loginError}
              </div>
            )}
          </form>

          <button
            type="button"
            onClick={onNavigateCustomer}
            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#148A8C] hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>بازگشت به منوی مشتریان</span>
          </button>
        </div>
      </div>
    );
  }

  const totalItems = menu.items.length;
  const availableItems = menu.items.filter((i) => i.available !== false).length;
  const unavailableItems = totalItems - availableItems;

  return (
    <div className="min-h-screen bg-[#F3F8F8] pb-14 text-[#102C30]">
      <header className="bg-[linear-gradient(145deg,#0B4B52_0%,#07353A_100%)] py-4 text-white shadow-[0_8px_24px_rgba(7,53,58,0.18)]">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#20B2B2] text-base font-black text-white">
              آرما
            </div>
            <div>
              <div className="text-base font-black">
                داشبورد مدیریت منوی کافه آرما
              </div>
              <div className="text-xs text-[#A6ECEC]">
                ذخیره دائمی روی سرور و همگام‌سازی فوری با منوی مشتریان
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateCustomer}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#20B2B2] px-3.5 py-2 text-xs font-bold whitespace-nowrap text-white transition-opacity hover:opacity-90"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>مشاهده منو</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold whitespace-nowrap text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 sm:px-7">
        {/* KPI Summary */}
        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#0B4B52]/12 bg-white p-4 shadow-[0_4px_14px_rgba(11,75,82,0.05)]">
            <div className="text-xs font-semibold text-[#708B8F]">کل آیتم‌ها</div>
            <div className="mt-1 text-2xl font-black tabular-nums text-[#07353A]">
              {toFa(totalItems)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#0B4B52]/12 bg-white p-4 shadow-[0_4px_14px_rgba(11,75,82,0.05)]">
            <div className="text-xs font-semibold text-[#708B8F]">موجود</div>
            <div className="mt-1 text-2xl font-black tabular-nums text-[#16794C]">
              {toFa(availableItems)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#0B4B52]/12 bg-white p-4 shadow-[0_4px_14px_rgba(11,75,82,0.05)]">
            <div className="text-xs font-semibold text-[#708B8F]">ناموجود</div>
            <div className="mt-1 text-2xl font-black tabular-nums text-[#C53030]">
              {toFa(unavailableItems)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#0B4B52]/12 bg-white p-4 shadow-[0_4px_14px_rgba(11,75,82,0.05)]">
            <div className="text-xs font-semibold text-[#708B8F]">لاین‌ها</div>
            <div className="mt-1 text-2xl font-black tabular-nums text-[#07353A]">
              {toFa(menu.categories.length)}
            </div>
          </div>
        </section>

        {/* Dashboard Tabs */}
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'items' as DashTab, label: 'آیتم‌ها و قیمت‌ها' },
            { id: 'cats' as DashTab, label: 'دسته‌بندی‌ها' },
            { id: 'settings' as DashTab, label: 'پشتیبان و تنظیمات' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 cursor-pointer rounded-xl border px-4 py-2.5 text-xs font-extrabold whitespace-nowrap transition-colors sm:text-sm ${
                activeTab === tab.id
                  ? 'border-[#0B4B52] bg-[#0B4B52] text-white'
                  : 'border-[#0B4B52]/14 bg-white text-[#486367] hover:border-[#20B2B2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Items Tab */}
        {activeTab === 'items' && (
          <div className="mt-4">
            <div className="rounded-2xl border border-[#0B4B52]/12 bg-white p-3.5 shadow-[0_6px_18px_rgba(11,75,82,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#708B8F]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجو در آیتم‌ها..."
                    className="w-full rounded-xl border border-[#0B4B52]/14 bg-[#F3F8F8] py-2 pr-9 pl-3 text-xs text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setItemModalOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#20B2B2_0%,#148A8C_100%)] px-4 py-2 text-xs font-extrabold whitespace-nowrap text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>آیتم جدید</span>
                </button>
              </div>

              <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setFilterCat('all')}
                  className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    filterCat === 'all'
                      ? 'border-[#20B2B2] bg-[#20B2B2] text-white'
                      : 'border-[#0B4B52]/12 bg-[#F3F8F8] text-[#486367]'
                  }`}
                >
                  همه ({toFa(menu.items.length)})
                </button>
                {menu.categories.map((cat) => {
                  const cnt = menu.items.filter(
                    (i) => i.category === cat.id,
                  ).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFilterCat(cat.id)}
                      className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                        filterCat === cat.id
                          ? 'border-[#20B2B2] bg-[#20B2B2] text-white'
                          : 'border-[#0B4B52]/12 bg-[#F3F8F8] text-[#486367]'
                      }`}
                    >
                      {cat.titleFa} ({toFa(cnt)})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[#20B2B2]/40 bg-white p-8 text-center text-xs text-[#486367]">
                آیتمی با این جستجو پیدا نشد.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredItems.map((item) => {
                  const cat = menu.categories.find(
                    (c) => c.id === item.category,
                  );
                  const isOn = item.available !== false;
                  const draftVal = draftPrices[item.id] ?? String(item.price);
                  const priceDirty = Number(draftVal) !== item.price;

                  return (
                    <article
                      key={item.id}
                      className={`flex flex-col gap-3 rounded-2xl border p-3.5 shadow-[0_6px_18px_rgba(11,75,82,0.05)] ${
                        isOn
                          ? 'border-[#0B4B52]/12 bg-white'
                          : 'border-dashed border-[#0B4B52]/20 bg-[#F9FBFB]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setItemModalOpen(true);
                          }}
                          className={`h-[78px] w-[78px] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[#0B4B52]/12 bg-[#E6F6F6] ${
                            !isOn ? 'opacity-70 grayscale' : ''
                          }`}
                        >
                          <MenuArtwork
                            src={item.img}
                            alt={item.nameFa}
                            itemId={item.id}
                            category={item.category}
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-black text-[#07353A] sm:text-base">
                              {item.nameFa}
                            </h3>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => void handleToggleFeatured(item)}
                              title="پیشنهاد ویژه"
                              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                                item.featured
                                  ? 'bg-[#FFF6E6] text-[#A36210]'
                                  : 'bg-[#F3F8F8] text-[#708B8F] hover:text-[#0B4B52]'
                              }`}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${item.featured ? 'fill-[#A36210]' : ''}`}
                              />
                              <span>ویژه</span>
                            </button>
                          </div>

                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#148A8C]">
                            <span>{cat ? cat.titleFa : item.category}</span>
                            {!isOn && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#C53030]">ناموجود</span>
                              </>
                            )}
                          </div>

                          <p className="mt-1 truncate text-xs text-[#486367]">
                            {item.desc || item.subFa}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#0B4B52]/12 pt-2.5">
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#20B2B2]/45 bg-[#F1FAFA] px-2 py-1">
                          <input
                            type="number"
                            min={0}
                            dir="ltr"
                            aria-label={`قیمت ${item.nameFa}`}
                            value={draftVal}
                            onChange={(e) =>
                              setDraftPrices((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void handleQuickSavePrice(item);
                              }
                            }}
                            className="w-16 bg-transparent text-center text-sm font-black tabular-nums text-[#07353A] focus:outline-none"
                          />
                          <span className="text-[11px] text-[#708B8F]">
                            هزار ت
                          </span>
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleQuickSavePrice(item)}
                            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold text-white transition-colors ${
                              priceDirty ? 'bg-[#0B4B52]' : 'bg-[#20B2B2]'
                            }`}
                          >
                            ثبت
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleToggleAvailable(item)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#486367]"
                          >
                            <span
                              className={`relative h-5 w-9 rounded-full transition-colors ${
                                isOn ? 'bg-[#20B2B2]' : 'bg-[#CBD5D7]'
                              }`}
                            >
                              <span
                                className={`absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                  isOn ? '-translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </span>
                            <span>{isOn ? 'موجود' : 'ناموجود'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setItemModalOpen(true);
                            }}
                            className="cursor-pointer rounded-xl border border-[#20B2B2]/40 bg-[#E6F6F6] px-3 py-1.5 text-xs font-bold text-[#0B4B52] hover:bg-[#20B2B2] hover:text-white"
                          >
                            ویرایش
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'cats' && (
          <div className="mt-4">
            <div className="flex items-center justify-between rounded-2xl border border-[#0B4B52]/12 bg-white p-4 shadow-[0_6px_18px_rgba(11,75,82,0.05)]">
              <strong className="text-sm font-black text-[#07353A]">
                مدیریت لاین‌ها و دسته‌بندی‌ها
              </strong>
              <button
                type="button"
                onClick={() => {
                  setEditingCat(null);
                  setCatModalOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#20B2B2_0%,#148A8C_100%)] px-4 py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>دسته‌بندی جدید</span>
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {menu.categories.map((cat) => {
                const cnt = menu.items.filter(
                  (i) => i.category === cat.id,
                ).length;
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#0B4B52]/12 bg-white p-4 shadow-[0_6px_18px_rgba(11,75,82,0.05)]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#20B2B2]/40 bg-[#E6F6F6] text-[#0B4B52]">
                        <CategoryIcon iconKey={cat.iconKey} />
                      </div>
                      <div>
                        <div className="text-sm font-black text-[#07353A]">
                          {cat.titleFa}
                        </div>
                        <div className="mt-0.5 text-xs text-[#486367]">
                          {cat.subFa ? `${cat.subFa} · ` : ''}
                          {formatFaNumber(cnt)} آیتم
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(cat);
                        setCatModalOpen(true);
                      }}
                      className="cursor-pointer rounded-xl border border-[#20B2B2]/40 bg-[#E6F6F6] px-3.5 py-1.5 text-xs font-bold text-[#0B4B52] hover:bg-[#20B2B2] hover:text-white"
                    >
                      ویرایش
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Settings & Backup Tab */}
        {activeTab === 'settings' && (
          <div className="mt-4 rounded-2xl border border-[#0B4B52]/12 bg-white p-5 shadow-[0_6px_18px_rgba(11,75,82,0.05)]">
            <h3 className="text-base font-black text-[#07353A]">
              پشتیبان‌گیری و بازیابی منو
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#486367]">
              تمام تغییرات منو در فایل{' '}
              <code dir="ltr" className="rounded bg-[#F3F8F8] px-1.5 py-0.5">
                /data/menu.json
              </code>{' '}
              و عکس‌های آپلودی در{' '}
              <code dir="ltr" className="rounded bg-[#F3F8F8] px-1.5 py-0.5">
                /data/uploads
              </code>{' '}
              ذخیره می‌شوند. می‌توانید نسخه پشتیبان تهیه کنید یا فایل پشتیبان قبلی را بازیابی نمایید.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#20B2B2]/45 bg-[#E6F6F6] px-4 py-2.5 text-xs font-bold text-[#0B4B52]"
              >
                <Download className="h-4 w-4" />
                <span>دانلود پشتیبان JSON</span>
              </button>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#0B4B52]/15 bg-[#F3F8F8] px-4 py-2.5 text-xs font-bold text-[#0B4B52]">
                <Upload className="h-4 w-4" />
                <span>بازیابی از فایل JSON</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                disabled={busyAction}
                onClick={() => void handleResetDefault()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C53030]/25 bg-[#FDEEEE] px-4 py-2.5 text-xs font-bold text-[#C53030]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>
                  {confirmReset
                    ? 'تأیید بازنشانی به منوی پیش‌فرض'
                    : 'بازنشانی به منوی پیش‌فرض'}
                </span>
              </button>
            </div>
          </div>
        )}
      </main>

      <ItemFormModal
        open={itemModalOpen}
        item={editingItem}
        categories={menu.categories}
        onClose={() => setItemModalOpen(false)}
        onUploadPhoto={(blob, filename) => uploadImage(blob, filename, token)}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />

      <CategoryFormModal
        open={catModalOpen}
        category={editingCat}
        hasItems={
          editingCat
            ? menu.items.some((i) => i.category === editingCat.id)
            : false
        }
        onClose={() => setCatModalOpen(false)}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
      />
    </div>
  );
}
