import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { MenuItem, MoodKey } from '../../types/menu.ts';
import { formatFaNumber } from '../../utils/persian.ts';
import { MenuArtwork } from '../ornaments/MenuArtwork.tsx';

interface SommelierModalProps {
  open: boolean;
  items: MenuItem[];
  onClose: () => void;
  onSelectItem: (item: MenuItem) => void;
}

const MOODS: { key: MoodKey; title: string; subtitle: string }[] = [
  {
    key: 'energy',
    title: 'انرژی و تمرکز',
    subtitle: 'کافئین بالا، طعم خالص قهوه',
  },
  {
    key: 'cozy',
    title: 'آرامش و لطافت',
    subtitle: 'دمنوش‌های معطر و سبک',
  },
  {
    key: 'luxury',
    title: 'مقوی و خاص آرما',
    subtitle: 'شیرهای طعم‌دار و ادویه‌ای',
  },
  {
    key: 'breakfast',
    title: 'صبحانه گرم و کامل',
    subtitle: 'املت، پنیر برشته و تست‌ها',
  },
];

export function SommelierModal({
  open,
  items,
  onClose,
  onSelectItem,
}: SommelierModalProps) {
  const [mood, setMood] = useState<MoodKey>('energy');

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const matches = items
    .filter((i) => i.available !== false && i.moods.includes(mood))
    .slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#07353A]/60 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sommelier-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-[490px] overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-[0_24px_60px_rgba(7,53,58,0.3)] sm:rounded-[26px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="block text-xs font-bold text-[#148A8C]">
              قهوه خوب، حال خوب
            </span>
            <h3
              id="sommelier-modal-title"
              className="mt-0.5 text-lg font-black text-[#07353A]"
            >
              الان چه حال‌وهوایی دارید؟
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#07353A]/85 text-white hover:bg-[#07353A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {MOODS.map((m) => {
            const active = mood === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setMood(m.key)}
                className={`cursor-pointer rounded-2xl border p-3 text-right transition-colors ${
                  active
                    ? 'border-[#20B2B2] bg-[#E6F6F6]'
                    : 'border-[#0B4B52]/13 bg-[#F3F8F8] hover:border-[#20B2B2]'
                }`}
              >
                <strong className="block text-sm font-extrabold text-[#07353A]">
                  {m.title}
                </strong>
                <span className="mt-0.5 block text-[11px] text-[#486367]">
                  {m.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-2.5">
          {matches.length === 0 ? (
            <p className="rounded-xl bg-[#F3F8F8] p-4 text-center text-xs text-[#486367]">
              در حال حاضر آیتم موجودی برای این حال‌وهوا ثبت نشده است.
            </p>
          ) : (
            matches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectItem(item);
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#0B4B52]/13 bg-[#F3F8F8] p-2.5 text-right transition-colors hover:border-[#20B2B2] hover:bg-[#E6F6F6]/60"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#0B4B52]/10 bg-white">
                  <MenuArtwork
                    src={item.img}
                    alt={item.nameFa}
                    itemId={item.id}
                    category={item.category}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-[#07353A]">
                    {item.nameFa}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#486367]">
                    {item.desc || item.subFa}
                  </div>
                </div>
                <div className="shrink-0 text-xs font-black whitespace-nowrap tabular-nums text-[#148A8C]">
                  {formatFaNumber(item.price)} ت
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
