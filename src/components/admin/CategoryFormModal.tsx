import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { CategoryIconKey, MenuCategory } from '../../types/menu.ts';
import { CategoryIcon } from '../ornaments/PersianMotifs.tsx';

interface CategoryFormModalProps {
  open: boolean;
  category: MenuCategory | null;
  hasItems: boolean;
  onClose: () => void;
  onSave: (cat: MenuCategory) => Promise<void>;
  onDelete: (catId: string) => Promise<void>;
}

const ICON_OPTIONS: { key: CategoryIconKey; label: string }[] = [
  { key: 'coffee', label: 'قهوه' },
  { key: 'milk', label: 'شیر' },
  { key: 'tea', label: 'چای' },
  { key: 'breakfast', label: 'صبحانه' },
  { key: 'cold', label: 'سرد' },
  { key: 'cake', label: 'کیک' },
];

export function CategoryFormModal({
  open,
  category,
  hasItems,
  onClose,
  onSave,
  onDelete,
}: CategoryFormModalProps) {
  const [titleFa, setTitleFa] = useState('');
  const [subFa, setSubFa] = useState('');
  const [iconKey, setIconKey] = useState<string>('coffee');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitleFa(category ? category.titleFa : '');
    setSubFa(category ? category.subFa || '' : '');
    setIconKey(category ? category.iconKey || 'coffee' : 'cold');
    setConfirmDelete(false);
    setError('');
  }, [open, category]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleFa.trim()) {
      setError('نام دسته‌بندی را وارد کنید.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        id: category ? category.id : `cat-${Date.now()}`,
        titleFa: titleFa.trim(),
        subFa: subFa.trim(),
        iconKey,
        sortOrder: category?.sortOrder,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره دسته‌بندی');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!category) return;
    if (hasItems) {
      setError('ابتدا آیتم‌های داخل این دسته‌بندی را حذف یا منتقل کنید.');
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    try {
      await onDelete(category.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در حذف دسته‌بندی');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#07353A]/60 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-[0_24px_60px_rgba(7,53,58,0.3)] sm:rounded-[24px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#0B4B52]/12 pb-3.5">
          <h3 className="text-lg font-black text-[#07353A]">
            {category ? `ویرایش «${category.titleFa}»` : 'دسته‌بندی جدید'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F3F8F8] text-[#102C30] hover:bg-[#E6F6F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="cat-title"
              className="mb-1.5 block text-xs font-bold text-[#07353A]"
            >
              نام دسته‌بندی *
            </label>
            <input
              id="cat-title"
              type="text"
              required
              value={titleFa}
              onChange={(e) => setTitleFa(e.target.value)}
              className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3.5 py-2.5 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              placeholder="مثلاً: نوشیدنی‌های سرد"
            />
          </div>

          <div>
            <label
              htmlFor="cat-sub"
              className="mb-1.5 block text-xs font-bold text-[#07353A]"
            >
              زیرعنوان کوتاه
            </label>
            <input
              id="cat-sub"
              type="text"
              value={subFa}
              onChange={(e) => setSubFa(e.target.value)}
              className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3.5 py-2.5 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              placeholder="مثلاً: خنک و باطراوت"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#07353A]">
              آیکون دسته‌بندی
            </span>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((opt) => {
                const active = iconKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIconKey(opt.key)}
                    title={opt.label}
                    className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                      active
                        ? 'border-[#20B2B2] bg-[#20B2B2] text-white'
                        : 'border-[#0B4B52]/15 bg-[#F3F8F8] text-[#0B4B52] hover:border-[#20B2B2]'
                    }`}
                  >
                    <CategoryIcon iconKey={opt.key} />
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FDEEEE] px-3.5 py-2 text-xs font-bold text-[#C53030]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-[#0B4B52]/12 pt-4">
            {category ? (
              <button
                type="button"
                disabled={saving}
                onClick={handleDeleteClick}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C53030]/25 bg-[#FDEEEE] px-3 py-2 text-xs font-bold text-[#C53030] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{confirmDelete ? 'تأیید حذف قطعی' : 'حذف'}</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-[#0B4B52]/15 bg-white px-4 py-2 text-xs font-bold text-[#0B4B52]"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl bg-[linear-gradient(135deg,#20B2B2_0%,#148A8C_100%)] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                {saving ? 'در حال ذخیره...' : 'ذخیره'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
