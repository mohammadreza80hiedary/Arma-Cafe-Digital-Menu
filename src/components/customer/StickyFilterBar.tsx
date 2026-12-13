import React from 'react';
import { Search, X } from 'lucide-react';
import type { MenuCategory } from '../../types/menu.ts';
import { toFa } from '../../utils/persian.ts';

export type QuickFilterMode = 'all' | 'available' | 'caffeineFree' | 'featured';

interface StickyFilterBarProps {
  categories: MenuCategory[];
  itemCountsByCategory: Record<string, number>;
  activeCategory: string;
  quickFilter: QuickFilterMode;
  searchQuery: string;
  onJumpCategory: (catId: string) => void;
  onQuickFilterChange: (mode: QuickFilterMode) => void;
  onSearchChange: (q: string) => void;
}

const QUICK_MODES: { id: QuickFilterMode; label: string }[] = [
  { id: 'all', label: 'همه' },
  { id: 'available', label: 'موجود' },
  { id: 'caffeineFree', label: 'بدون کافئین' },
  { id: 'featured', label: 'پیشنهاد باریستا' },
];

export function StickyFilterBar({
  categories,
  itemCountsByCategory,
  activeCategory,
  quickFilter,
  searchQuery,
  onJumpCategory,
  onQuickFilterChange,
  onSearchChange,
}: StickyFilterBarProps) {
  return (
    <div
      id="stickyBar"
      className="sticky top-0 z-30 mt-5 border-y border-[#20B2B2]/35 bg-[#F3F8F8]/95 py-2.5 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1100px] px-4 sm:px-7">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          {/* Category jump tabs */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              const count = itemCountsByCategory[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onJumpCategory(cat.id)}
                  className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'border-[#20B2B2] bg-[#20B2B2] text-white shadow-[0_4px_12px_rgba(32,178,178,0.28)]'
                      : 'border-[#0B4B52]/15 bg-white text-[#486367] hover:border-[#20B2B2] hover:text-[#0B4B52]'
                  }`}
                >
                  <span>{cat.titleFa}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      isActive ? 'text-[#DFF9F9]' : 'text-[#708B8F]'
                    }`}
                  >
                    ({toFa(count)})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Quick Filters */}
          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-[#0B4B52]/10">
              {QUICK_MODES.map((m) => {
                const active = quickFilter === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onQuickFilterChange(m.id)}
                    className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#0B4B52] text-white'
                        : 'text-[#486367] hover:bg-[#E6F6F6] hover:text-[#0B4B52]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[190px] flex-1 sm:w-[230px] sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#708B8F]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="جستجو (لاته، املت، پسته...)"
                aria-label="جستجو در منو"
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-white py-2 pr-9 pl-8 text-xs font-medium text-[#102C30] placeholder:text-[#708B8F] focus:border-[#20B2B2] focus:ring-2 focus:ring-[#20B2B2]/20 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute top-1/2 left-2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#E6F6F6] text-[#0B4B52] hover:bg-[#20B2B2] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
