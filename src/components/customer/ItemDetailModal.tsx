import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { MenuCategory, MenuItem } from '../../types/menu.ts';
import { formatFaNumber, toFa } from '../../utils/persian.ts';
import { MenuArtwork } from '../ornaments/MenuArtwork.tsx';

interface ItemDetailModalProps {
  item: MenuItem | null;
  category?: MenuCategory;
  onClose: () => void;
}

export function ItemDetailModal({
  item,
  category,
  onClose,
}: ItemDetailModalProps) {
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  const isAvailable = item.available !== false;
  const label1 = item.isFood ? 'طعم و عطر' : 'عطر و غلظت';
  const label2 = 'میزان شیرینی';
  const label3 = item.isFood ? 'سیرکنندگی' : 'سطح کافئین';
  const val3 = item.isFood
    ? `${toFa(item.caffeine)}٪`
    : item.caffeine === 0
      ? 'بدون کافئین'
      : `${toFa(item.caffeine)}٪`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#07353A]/60 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-[490px] overflow-y-auto rounded-t-[28px] bg-white shadow-[0_24px_60px_rgba(7,53,58,0.3)] sm:rounded-[26px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[245px] w-full overflow-hidden bg-[#E6F6F6]">
          <MenuArtwork
            src={item.img}
            alt={item.nameFa}
            itemId={item.id}
            category={item.category}
            loading="eager"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07353A]/35 via-transparent to-white" />

          {category && (
            <span className="absolute top-4 right-4 z-10 rounded-lg bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0B4B52] shadow-sm">
              {category.titleFa}
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جزئیات"
            className="absolute top-3.5 left-3.5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-[#07353A]/75 text-white transition-colors hover:bg-[#07353A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-1 pb-6 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3
                id="detail-modal-title"
                className="text-xl font-black text-[#07353A] sm:text-2xl"
              >
                {item.nameFa}
              </h3>
              {item.subFa && (
                <div className="mt-0.5 text-xs font-semibold text-[#148A8C]">
                  {item.subFa}
                </div>
              )}
            </div>

            <div className="shrink-0 rounded-2xl border border-[#20B2B2]/45 bg-[#E6F6F6] px-3.5 py-1.5 text-center tabular-nums">
              {isAvailable ? (
                <>
                  <strong className="block text-lg leading-tight font-black text-[#0B4B52]">
                    {formatFaNumber(item.price)}
                  </strong>
                  <span className="text-[11px] text-[#486367]">هزار تومان</span>
                </>
              ) : (
                <>
                  <strong className="block text-sm font-black text-[#9A2A2A]">
                    ناموجود
                  </strong>
                  <span className="text-[11px] text-[#9A2A2A]">
                    فعلاً ارائه نمی‌شود
                  </span>
                </>
              )}
            </div>
          </div>

          {item.desc && (
            <p className="mt-3 text-sm leading-relaxed text-[#486367]">
              {item.desc}
            </p>
          )}

          {/* Sensory profile */}
          <div className="mt-4 grid gap-2.5 rounded-2xl border border-[#0B4B52]/12 bg-[#F1FAFA] p-3.5">
            {[
              { label: label1, value: item.intensity, text: `${toFa(item.intensity)}٪` },
              { label: label2, value: item.sweetness, text: `${toFa(item.sweetness)}٪` },
              { label: label3, value: item.caffeine, text: val3 },
            ].map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[88px_1fr_64px] items-center gap-2.5 text-xs"
              >
                <span className="font-bold text-[#0B4B52]">{row.label}</span>
                <div className="h-2 overflow-hidden rounded-full bg-[#0B4B52]/12">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#20B2B2] to-[#0B4B52] transition-all duration-500"
                    style={{ width: `${Math.max(0, Math.min(100, row.value))}%` }}
                  />
                </div>
                <span className="text-left text-[11px] font-bold tabular-nums text-[#07353A]">
                  {row.text}
                </span>
              </div>
            ))}
          </div>

          {item.notes.length > 0 && (
            <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-semibold text-[#0B4B52]">
              {item.notes.map((note, idx) => (
                <React.Fragment key={note}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#20B2B2]">
                      ·
                    </span>
                  )}
                  <span>{note}</span>
                </React.Fragment>
              ))}
            </div>
          )}

          {item.pairing && (
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-dashed border-[#20B2B2]/45 bg-[#F3F8F8] p-3.5 text-xs leading-relaxed text-[#102C30]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#148A8C]" />
              <span>{item.pairing}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
