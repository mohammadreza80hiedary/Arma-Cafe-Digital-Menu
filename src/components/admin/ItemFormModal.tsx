import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import type { MenuCategory, MenuItem, MoodKey } from '../../types/menu.ts';
import { optimizePhotoBeforeUpload } from '../../utils/imageUpload.ts';
import { toFa } from '../../utils/persian.ts';
import { MenuArtwork } from '../ornaments/MenuArtwork.tsx';

interface ItemFormModalProps {
  open: boolean;
  item: MenuItem | null;
  categories: MenuCategory[];
  onClose: () => void;
  onUploadPhoto: (blob: Blob, filename: string) => Promise<string>;
  onSave: (item: MenuItem) => Promise<void>;
  onDelete: (itemId: string) => Promise<void>;
}

const MOOD_OPTIONS: { key: MoodKey; label: string }[] = [
  { key: 'energy', label: 'انرژی و تمرکز' },
  { key: 'cozy', label: 'آرامش و لطافت' },
  { key: 'luxury', label: 'مقوی و خاص آرما' },
  { key: 'breakfast', label: 'صبحانه گرم و کامل' },
];

export function ItemFormModal({
  open,
  item,
  categories,
  onClose,
  onUploadPhoto,
  onSave,
  onDelete,
}: ItemFormModalProps) {
  const [nameFa, setNameFa] = useState('');
  const [category, setCategory] = useState('coffee');
  const [price, setPrice] = useState('0');
  const [badge, setBadge] = useState('');
  const [subFa, setSubFa] = useState('');
  const [desc, setDesc] = useState('');
  const [img, setImg] = useState('');
  const [available, setAvailable] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [isFood, setIsFood] = useState(false);
  const [intensity, setIntensity] = useState(70);
  const [sweetness, setSweetness] = useState(40);
  const [caffeine, setCaffeine] = useState(50);
  const [notesText, setNotesText] = useState('');
  const [pairing, setPairing] = useState('');
  const [moods, setMoods] = useState<MoodKey[]>([]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setNameFa(item ? item.nameFa : '');
    setCategory(item ? item.category : categories[0]?.id || 'coffee');
    setPrice(item ? String(item.price) : '');
    setBadge(item ? item.badge || '' : '');
    setSubFa(item ? item.subFa || '' : '');
    setDesc(item ? item.desc || '' : '');
    setImg(item ? item.img || '' : '');
    setAvailable(item ? item.available !== false : true);
    setFeatured(item ? Boolean(item.featured) : false);
    setIsFood(item ? Boolean(item.isFood) : false);
    setIntensity(item ? item.intensity ?? 70 : 70);
    setSweetness(item ? item.sweetness ?? 40 : 40);
    setCaffeine(item ? item.caffeine ?? 50 : 50);
    setNotesText(item && Array.isArray(item.notes) ? item.notes.join('، ') : '');
    setPairing(item ? item.pairing || '' : '');
    setMoods(item && Array.isArray(item.moods) ? item.moods : []);
    setConfirmDelete(false);
    setError('');
  }, [open, item, categories]);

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

  const itemId = item ? item.id : `item-${Date.now()}`;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const optimized = await optimizePhotoBeforeUpload(file);
      const uploadedUrl = await onUploadPhoto(
        optimized.blob,
        optimized.filename,
      );
      setImg(uploadedUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'خطا در بارگذاری عکس روی سرور',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleMood = (key: MoodKey) => {
    setMoods((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameFa.trim()) {
      setError('نام آیتم الزامی است.');
      return;
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('قیمت معتبر وارد کنید.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const notes = notesText
        .split(/[،,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      await onSave({
        id: item ? item.id : itemId,
        category,
        nameFa: nameFa.trim(),
        subFa: subFa.trim(),
        price: Math.round(parsedPrice),
        badge: badge.trim(),
        featured,
        available,
        isFood,
        img: img.trim() || `art:${item ? item.id : itemId}`,
        desc: desc.trim(),
        intensity,
        sweetness,
        caffeine,
        notes,
        pairing: pairing.trim(),
        moods,
        sortOrder: item?.sortOrder,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره آیتم');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!item) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onDelete(item.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در حذف آیتم');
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
        className="max-h-[92vh] w-full max-w-[600px] overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-[0_24px_60px_rgba(7,53,58,0.3)] sm:rounded-[24px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#0B4B52]/12 pb-3.5">
          <h3 className="text-lg font-black text-[#07353A]">
            {item ? `ویرایش «${item.nameFa}»` : 'افزودن آیتم جدید'}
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
          {/* Direct Device Photo Upload */}
          <div className="flex flex-col items-center gap-3.5 rounded-2xl border border-dashed border-[#20B2B2]/50 bg-[#F1FAFA] p-3.5 sm:flex-row">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#0B4B52]/15 bg-white">
              <MenuArtwork
                src={img}
                alt={nameFa || 'پیش‌نمایش'}
                itemId={itemId}
                category={category}
                loading="eager"
              />
            </div>

            <div className="flex w-full flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#20B2B2]/50 bg-[#E6F6F6] px-3.5 py-2 text-xs font-bold text-[#0B4B52] transition-colors hover:bg-[#20B2B2] hover:text-white">
                  {uploading ? (
                    <Upload className="h-4 w-4 animate-bounce" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                  <span>
                    {uploading
                      ? 'در حال ذخیره روی سرور...'
                      : 'انتخاب و آپلود عکس از دستگاه'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {img && !img.startsWith('art:') && (
                  <button
                    type="button"
                    onClick={() => setImg(`art:${itemId}`)}
                    className="cursor-pointer rounded-xl border border-[#0B4B52]/15 bg-white px-2.5 py-2 text-[11px] font-semibold text-[#486367] hover:text-[#C53030]"
                  >
                    استفاده از طرح پیش‌فرض
                  </button>
                )}
              </div>

              <input
                type="text"
                dir="ltr"
                value={img}
                onChange={(e) => setImg(e.target.value)}
                placeholder="/uploads/arma-... یا مسیر تصویر"
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-white px-3 py-2 text-xs text-[#102C30] focus:border-[#20B2B2] focus:outline-none"
              />
              <span className="text-[11px] text-[#708B8F]">
                عکس انتخاب‌شده مستقیماً روی دیسک سرور (/data/uploads) ذخیره و بلافاصله برای همه مشتریان نمایش داده می‌شود.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="item-name"
                className="mb-1 block text-xs font-bold text-[#07353A]"
              >
                نام آیتم *
              </label>
              <input
                id="item-name"
                type="text"
                required
                value={nameFa}
                onChange={(e) => setNameFa(e.target.value)}
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-cat"
                className="mb-1 block text-xs font-bold text-[#07353A]"
              >
                دسته‌بندی *
              </label>
              <select
                id="item-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.titleFa}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="item-price"
                className="mb-1 block text-xs font-bold text-[#07353A]"
              >
                قیمت (هزار تومان) *
              </label>
              <input
                id="item-price"
                type="number"
                min={0}
                step={1}
                required
                dir="ltr"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm font-bold tabular-nums text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-badge"
                className="mb-1 block text-xs font-bold text-[#07353A]"
              >
                برچسب روی عکس
              </label>
              <input
                id="item-badge"
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="مثلاً: ویژه آرما، پرفروش"
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="item-sub"
              className="mb-1 block text-xs font-bold text-[#07353A]"
            >
              زیرعنوان کوتاه
            </label>
            <input
              id="item-sub"
              type="text"
              value={subFa}
              onChange={(e) => setSubFa(e.target.value)}
              className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="item-desc"
              className="mb-1 block text-xs font-bold text-[#07353A]"
            >
              توضیحات
            </label>
            <textarea
              id="item-desc"
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm leading-relaxed text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-4 rounded-xl border border-[#0B4B52]/12 bg-[#F3F8F8] px-3.5 py-2.5 text-xs font-bold text-[#07353A]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="h-4 w-4 accent-[#20B2B2]"
              />
              <span>موجود در منو</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#20B2B2]"
              />
              <span>پیشنهاد ویژه باریستا</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isFood}
                onChange={(e) => setIsFood(e.target.checked)}
                className="h-4 w-4 accent-[#20B2B2]"
              />
              <span>صبحانه / خوراکی</span>
            </label>
          </div>

          <div className="grid gap-2.5 rounded-xl border border-[#0B4B52]/12 bg-[#F3F8F8] p-3.5">
            {[
              {
                label: 'عطر و غلظت',
                val: intensity,
                setter: setIntensity,
              },
              {
                label: 'میزان شیرینی',
                val: sweetness,
                setter: setSweetness,
              },
              {
                label: isFood ? 'میزان سیرکنندگی' : 'سطح کافئین',
                val: caffeine,
                setter: setCaffeine,
              },
            ].map((sl) => (
              <div
                key={sl.label}
                className="grid grid-cols-[100px_1fr_44px] items-center gap-2.5 text-xs font-bold text-[#0B4B52]"
              >
                <span>{sl.label}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sl.val}
                  onChange={(e) => sl.setter(Number(e.target.value))}
                  className="w-full accent-[#20B2B2]"
                />
                <span className="text-left tabular-nums">{toFa(sl.val)}٪</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="item-notes"
                className="mb-1 block text-xs font-bold text-[#07353A]"
              >
                ویژگی‌های طعم (با ویرگول جدا کنید)
              </label>
              <input
                id="item-notes"
                type="text"
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="بافت مخملی، عطر هل"
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-pairing"
                className="mb-1 block text-xs font-bold text-[#07353A]"
              >
                پیشنهاد همراهی
              </label>
              <input
                id="item-pairing"
                type="text"
                value={pairing}
                onChange={(e) => setPairing(e.target.value)}
                className="w-full rounded-xl border border-[#0B4B52]/15 bg-[#FAFCFC] px-3 py-2 text-sm text-[#102C30] focus:border-[#20B2B2] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#07353A]">
              دسته‌بندی در پیشنهاد هوشمند حال‌وهوا
            </span>
            <div className="flex flex-wrap gap-3 rounded-xl border border-[#0B4B52]/12 bg-[#F3F8F8] px-3.5 py-2.5 text-xs font-bold text-[#07353A]">
              {MOOD_OPTIONS.map((m) => (
                <label
                  key={m.key}
                  className="inline-flex cursor-pointer items-center gap-1.5"
                >
                  <input
                    type="checkbox"
                    checked={moods.includes(m.key)}
                    onChange={() => toggleMood(m.key)}
                    className="h-4 w-4 accent-[#20B2B2]"
                  />
                  <span>{m.label}</span>
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FDEEEE] px-3.5 py-2.5 text-xs font-bold text-[#C53030]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-[#0B4B52]/12 pt-4">
            {item ? (
              <button
                type="button"
                disabled={saving || uploading}
                onClick={handleDeleteClick}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C53030]/25 bg-[#FDEEEE] px-3 py-2 text-xs font-bold text-[#C53030] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{confirmDelete ? 'تأیید حذف قطعی' : 'حذف آیتم'}</span>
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
                disabled={saving || uploading}
                className="cursor-pointer rounded-xl bg-[linear-gradient(135deg,#20B2B2_0%,#148A8C_100%)] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                {saving ? 'در حال ذخیره...' : 'ذخیره روی سرور'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
