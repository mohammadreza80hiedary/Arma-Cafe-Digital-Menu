import React from 'react';
import { ChevronLeft, Sparkles } from 'lucide-react';
import type { MenuItem } from '../../types/menu.ts';
import { formatFaNumber } from '../../utils/persian.ts';
import { MenuArtwork } from '../ornaments/MenuArtwork.tsx';
import { ToranjDivider } from '../ornaments/PersianMotifs.tsx';

interface FeaturedCarouselProps {
  items: MenuItem[];
  onSelectItem: (item: MenuItem) => void;
  onOpenSommelier: () => void;
}

export function FeaturedCarousel({
  items,
  onSelectItem,
  onOpenSommelier,
}: FeaturedCarouselProps) {
  const picks = items.filter((i) => i.featured && i.available !== false);

  return (
    <section
      id="featured"
      className="mx-auto mt-5 max-w-[1100px] px-4 sm:px-7"
    >
      <ToranjDivider />

      <div className="mb-3.5 flex items-end justify-between gap-3">
        <div>
          <span className="block text-xs font-bold text-[#148A8C]">
            انتخاب اختصاصی باریستا
          </span>
          <h2 className="text-lg font-black text-[#0B4B52] sm:text-xl">
            پیشنهاد ویژه کافه آرما
          </h2>
        </div>
        <span className="text-xs font-medium whitespace-nowrap text-[#708B8F]">
          لمس کارت برای شناسنامه طعم
        </span>
      </div>

      {picks.length > 0 && (
        <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2.5">
          {picks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="group relative h-[256px] w-[224px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl border border-[#20B2B2]/40 bg-[#07353A] text-right shadow-[0_8px_22px_rgba(11,75,82,0.09)] transition-transform duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(11,75,82,0.16)]"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                <MenuArtwork
                  src={item.img}
                  alt={item.nameFa}
                  itemId={item.id}
                  category={item.category}
                  loading="eager"
                />
              </div>

              <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#07353A]/95 via-[#07353A]/35 to-[#07353A]/20 p-3.5 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B4B52]">
                    {item.badge || 'ویژه آرما'}
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-[#B4F2F2]">
                    {item.subFa}
                  </span>
                  <div className="mt-0.5 text-base font-black text-white">
                    {item.nameFa}
                  </div>
                  {item.notes.length > 0 && (
                    <div className="mt-1 truncate text-[11px] text-white/80">
                      {item.notes.slice(0, 2).join(' · ')}
                    </div>
                  )}

                  <div className="mt-2.5 flex items-center justify-between border-t border-white/20 pt-2 text-sm font-black tabular-nums">
                    <span>
                      {formatFaNumber(item.price)}{' '}
                      <small className="text-[11px] font-normal text-white/85">
                        هزار تومان
                      </small>
                    </span>
                    <ChevronLeft className="h-4 w-4 text-[#B4F2F2] transition-transform group-hover:-translate-x-0.5" />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Barista mood selector strip */}
      <button
        type="button"
        onClick={onOpenSommelier}
        className="mt-3 flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#20B2B2]/40 bg-white px-4 py-3.5 text-right shadow-[0_6px_18px_rgba(11,75,82,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#20B2B2]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#20B2B2]/35 bg-[#E6F6F6] text-[#0B4B52]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#0B4B52]">
              انتخاب سریع بر اساس حال‌وهوای الان
            </div>
            <div className="mt-0.5 text-xs text-[#486367]">
              پیشنهاد اختصاصی باریستا برای انرژی، آرامش، طعم‌های مقوی یا صبحانه گرم
            </div>
          </div>
        </div>
        <span className="shrink-0 rounded-xl bg-[#0B4B52] px-3.5 py-2 text-xs font-bold whitespace-nowrap text-white">
          پیشنهاد هوشمند
        </span>
      </button>
    </section>
  );
}
