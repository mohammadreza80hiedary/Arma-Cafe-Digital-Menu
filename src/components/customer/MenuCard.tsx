import React from 'react';
import { ChevronLeft } from 'lucide-react';
import type { MenuItem } from '../../types/menu.ts';
import { formatFaNumber, toFa } from '../../utils/persian.ts';
import { MenuArtwork } from '../ornaments/MenuArtwork.tsx';
import { CardBotehMark } from '../ornaments/PersianMotifs.tsx';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function MenuCard({ item, onSelect }: MenuCardProps) {
  const isAvailable = item.available !== false;
  const thirdLabel = item.isFood
    ? `سیرکنندگی ${toFa(item.caffeine)}٪`
    : item.caffeine === 0
      ? 'بدون کافئین'
      : `کافئین ${toFa(item.caffeine)}٪`;

  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${item.nameFa} — ${isAvailable ? `${formatFaNumber(item.price)} هزار تومان` : 'ناموجود'}`}
      className={`group relative flex cursor-pointer items-stretch gap-3.5 overflow-hidden rounded-[20px] border p-3 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#20B2B2] focus-visible:outline-none ${
        isAvailable
          ? 'border-[#0B4B52]/13 bg-white shadow-[0_6px_20px_rgba(11,75,82,0.06)] hover:-translate-y-0.5 hover:border-[#20B2B2] hover:shadow-[0_14px_30px_rgba(11,75,82,0.13)]'
          : 'border-[#0B4B52]/12 bg-[#F6F9F9] opacity-75'
      }`}
    >
      {/* Subtle Iranian inner hairline corner accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 h-3 w-3 rounded-tr-md border-t border-r border-[#20B2B2]/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 rounded-bl-md border-b border-l border-[#20B2B2]/35"
      />

      {/* Boteh Jegheh corner stamp */}
      <CardBotehMark className="pointer-events-none absolute top-2 left-2 h-7 w-7 opacity-70 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:opacity-100" />

      {/* Framed Thumbnail */}
      <div className="relative h-[120px] w-[108px] shrink-0 overflow-hidden rounded-2xl border border-[#0B4B52]/12 bg-[#E6F6F6] sm:h-[126px] sm:w-[118px]">
        {!isAvailable ? (
          <span className="absolute top-1.5 right-1.5 z-10 rounded-md bg-[#9A2A2A]/95 px-2 py-0.5 text-[10px] font-bold text-white">
            ناموجود
          </span>
        ) : item.badge ? (
          <span className="absolute top-1.5 right-1.5 z-10 rounded-md bg-[#0B4B52]/90 px-2 py-0.5 text-[10px] font-bold text-white">
            {item.badge}
          </span>
        ) : null}

        <div
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            !isAvailable ? 'grayscale' : ''
          }`}
        >
          <MenuArtwork
            src={item.img}
            alt={item.nameFa}
            itemId={item.id}
            category={item.category}
          />
        </div>
      </div>

      {/* Rich Content Column */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <h3 className="pl-7 text-[15px] leading-snug font-black text-[#07353A] sm:text-base">
            {item.nameFa}
          </h3>

          {item.subFa && (
            <div className="mt-0.5 text-[11px] font-semibold text-[#148A8C]">
              {item.subFa}
            </div>
          )}

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#486367]">
            {item.desc || item.subFa}
          </p>

          {/* Unboxed clean tasting metadata + micro intensity indicator */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-[#708B8F]">
            <span>{thirdLabel}</span>
            {item.notes.slice(0, 2).map((note) => (
              <React.Fragment key={note}>
                <span aria-hidden="true">·</span>
                <span className="text-[#486367]">{note}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Bottom Price & Detail Cue */}
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-dashed border-[#0B4B52]/13 pt-2">
          {isAvailable ? (
            <div className="inline-flex items-baseline gap-1 rounded-xl border border-[#20B2B2]/40 bg-[#F1FAFA] px-2.5 py-0.5 tabular-nums">
              <span className="text-base font-black text-[#0B4B52]">
                {formatFaNumber(item.price)}
              </span>
              <span className="text-[11px] font-medium text-[#486367]">
                هزار تومان
              </span>
            </div>
          ) : (
            <span className="inline-flex items-center rounded-xl border border-[#C53030]/25 bg-[#FDEEEE] px-2.5 py-1 text-xs font-bold text-[#9A2A2A]">
              فعلاً ناموجود
            </span>
          )}

          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#148A8C] transition-transform group-hover:-translate-x-0.5">
            <span>جزئیات</span>
            <ChevronLeft className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
