import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, RotateCcw } from 'lucide-react';
import type { MenuData, MenuItem } from '../../types/menu.ts';
import { normalizePersian, toFa } from '../../utils/persian.ts';
import { CategoryIcon, ToranjDivider } from '../ornaments/PersianMotifs.tsx';
import { FeaturedCarousel } from './FeaturedCarousel.tsx';
import { HeroHeader } from './HeroHeader.tsx';
import { HospitalityFooter } from './HospitalityFooter.tsx';
import { ItemDetailModal } from './ItemDetailModal.tsx';
import { MenuCard } from './MenuCard.tsx';
import { SommelierModal } from './SommelierModal.tsx';
import { StickyFilterBar, type QuickFilterMode } from './StickyFilterBar.tsx';

interface CustomerMenuPageProps {
  menu: MenuData;
  loading: boolean;
  onShowToast: (msg: string) => void;
}

export function CustomerMenuPage({
  menu,
  loading,
  onShowToast,
}: CustomerMenuPageProps) {
  const [activeCategory, setActiveCategory] = useState<string>(
    menu.categories[0]?.id || '',
  );
  const [quickFilter, setQuickFilter] = useState<QuickFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [sommelierOpen, setSommelierOpen] = useState<boolean>(false);
  const [showBackTop, setShowBackTop] = useState<boolean>(false);

  useEffect(() => {
    if (menu.categories.length > 0 && !activeCategory) {
      setActiveCategory(menu.categories[0].id);
    }
  }, [menu.categories, activeCategory]);

  const itemCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of menu.categories) {
      counts[cat.id] = 0;
    }
    for (const item of menu.items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [menu]);

  const filteredSections = useMemo(() => {
    const q = normalizePersian(searchQuery);
    return menu.categories
      .map((cat) => {
        const items = menu.items.filter((item) => {
          if (item.category !== cat.id) return false;
          if (quickFilter === 'available' && item.available === false) {
            return false;
          }
          if (
            quickFilter === 'caffeineFree' &&
            (item.isFood || item.caffeine > 0)
          ) {
            return false;
          }
          if (quickFilter === 'featured' && !item.featured) {
            return false;
          }
          if (!q) return true;
          const haystack = normalizePersian(
            [
              item.nameFa,
              item.subFa,
              item.desc,
              item.badge,
              ...(item.notes || []),
            ].join(' '),
          );
          return haystack.includes(q);
        });
        return { category: cat, items };
      })
      .filter((sec) => sec.items.length > 0);
  }, [menu, quickFilter, searchQuery]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        setShowBackTop(window.scrollY > 420);

        const sections = document.querySelectorAll<HTMLElement>(
          '[data-cat-section]',
        );
        if (!sections.length) return;
        const sticky = document.getElementById('stickyBar');
        const threshold = (sticky ? sticky.offsetHeight : 96) + 52;
        let current = sections[0].dataset.catSection || '';
        for (let i = 0; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top <= threshold) {
            current = sections[i].dataset.catSection || current;
          }
        }
        if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
        ) {
          current =
            sections[sections.length - 1].dataset.catSection || current;
        }
        if (current) {
          setActiveCategory(current);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleJumpCategory = (catId: string) => {
    if (searchQuery.trim() !== '' || quickFilter !== 'all') {
      setSearchQuery('');
      setQuickFilter('all');
    }
    setActiveCategory(catId);
    requestAnimationFrame(() => {
      const el = document.getElementById(`cat-${catId}`);
      if (!el) return;
      const sticky = document.getElementById('stickyBar');
      const offset = (sticky ? sticky.offsetHeight : 90) + 12;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  const handleJumpLocation = () => {
    const el = document.getElementById('location');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 20;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleCopyAddress = () => {
    const addr =
      'شاهین‌شهر، سعدی شمالی، خیابان خواجه عبدالله انصاری - کافه آرما';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      void navigator.clipboard.writeText(addr);
    }
    onShowToast('نشانی کافه آرما کپی شد');
  };

  const availableCount = menu.items.filter((i) => i.available !== false).length;
  const selectedCategory = selectedItem
    ? menu.categories.find((c) => c.id === selectedItem.category)
    : undefined;

  return (
    <div className="min-h-screen bg-[#F3F8F8] text-[#102C30]">
      <HeroHeader
        totalItems={menu.items.length}
        availableItems={availableCount}
        totalCategories={menu.categories.length}
        onOpenSommelier={() => setSommelierOpen(true)}
        onJumpToLocation={handleJumpLocation}
      />

      <FeaturedCarousel
        items={menu.items}
        onSelectItem={(item) => setSelectedItem(item)}
        onOpenSommelier={() => setSommelierOpen(true)}
      />

      <StickyFilterBar
        categories={menu.categories}
        itemCountsByCategory={itemCountsByCategory}
        activeCategory={activeCategory}
        quickFilter={quickFilter}
        searchQuery={searchQuery}
        onJumpCategory={handleJumpCategory}
        onQuickFilterChange={setQuickFilter}
        onSearchChange={setSearchQuery}
      />

      <main
        id="menuRoot"
        className="mx-auto max-w-[1100px] px-4 pt-2 sm:px-7"
      >
        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-[146px] animate-pulse rounded-[20px] border border-[#0B4B52]/10 bg-white/80"
              />
            ))}
          </div>
        ) : filteredSections.length === 0 ? (
          <div className="mt-7 rounded-[20px] border border-dashed border-[#20B2B2]/50 bg-white px-5 py-11 text-center">
            <div className="text-base font-black text-[#0B4B52]">
              آیتمی با این فیلتر یا جستجو یافت نشد
            </div>
            <p className="mt-1.5 text-xs text-[#486367]">
              فیلتر را بازنشانی کنید یا عبارت دیگری بنویسید.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setQuickFilter('all');
              }}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B4B52] px-4 py-2 text-xs font-bold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>نمایش همه منو</span>
            </button>
          </div>
        ) : (
          filteredSections.map(({ category, items }, idx) => (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              data-cat-section={category.id}
              className="pt-7"
            >
              {idx > 0 && <ToranjDivider />}

              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#20B2B2]/45 bg-white text-[#0B4B52] shadow-[0_4px_12px_rgba(11,75,82,0.06)]">
                  <CategoryIcon iconKey={category.iconKey} />
                </div>
                <div>
                  {category.subFa && (
                    <span className="block text-xs font-bold text-[#148A8C]">
                      {category.subFa}
                    </span>
                  )}
                  <h2 className="text-lg font-black text-[#0B4B52] sm:text-xl">
                    {category.titleFa}
                  </h2>
                </div>
                <div className="hidden h-[1.5px] flex-1 bg-gradient-to-l from-[#20B2B2]/40 to-transparent sm:block" />
                <span className="text-xs font-bold whitespace-nowrap tabular-nums text-[#486367]">
                  {toFa(items.length)} آیتم
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {items.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onSelect={(chosen) => setSelectedItem(chosen)}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <HospitalityFooter onCopyAddress={handleCopyAddress} />

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="بازگشت به بالا"
        className={`fixed bottom-5 left-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#20B2B2]/50 bg-white text-[#0B4B52] shadow-[0_10px_24px_rgba(11,75,82,0.18)] transition-all duration-300 ${
          showBackTop
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <ArrowUp className="h-5 w-5" />
      </button>

      <ItemDetailModal
        item={selectedItem}
        category={selectedCategory}
        onClose={() => setSelectedItem(null)}
      />

      <SommelierModal
        open={sommelierOpen}
        items={menu.items}
        onClose={() => setSommelierOpen(false)}
        onSelectItem={(item) => setSelectedItem(item)}
      />
    </div>
  );
}
