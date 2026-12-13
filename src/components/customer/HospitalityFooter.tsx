import React from 'react';
import { Copy, Heart, Instagram, MapPin } from 'lucide-react';
import {
  EslimiFriezeBand,
  GirihTileBackdrop,
  LachakToranjCorner,
  ToranjDivider,
} from '../ornaments/PersianMotifs.tsx';

interface HospitalityFooterProps {
  onCopyAddress: () => void;
}

export function HospitalityFooter({ onCopyAddress }: HospitalityFooterProps) {
  return (
    <>
      {/* Warm Iranian Hospitality Letter */}
      <section className="mx-auto mt-10 max-w-[1100px] px-4 sm:px-7">
        <ToranjDivider />

        <div className="relative overflow-hidden rounded-[26px] border border-[#20B2B2]/45 bg-white px-6 py-9 text-center shadow-[0_8px_24px_rgba(11,75,82,0.07)] sm:px-10">
          <LachakToranjCorner className="pointer-events-none absolute top-1.5 left-1.5 h-16 w-16 text-[#148A8C]/45" />
          <LachakToranjCorner className="pointer-events-none absolute top-1.5 right-1.5 h-16 w-16 -scale-x-100 text-[#148A8C]/45" />
          <LachakToranjCorner className="pointer-events-none absolute bottom-1.5 left-1.5 h-16 w-16 -scale-y-100 text-[#148A8C]/45" />
          <LachakToranjCorner className="pointer-events-none absolute right-1.5 bottom-1.5 h-16 w-16 -scale-100 text-[#148A8C]/45" />

          <div className="relative z-10 inline-flex items-center gap-2 text-xs font-extrabold text-[#0B4B52]">
            <Heart className="h-4 w-4 fill-[#20B2B2] text-[#20B2B2]" />
            <span>مشتریان عزیز و دوست‌داشتنی ما</span>
          </div>

          <p className="relative z-10 mx-auto mt-3.5 max-w-[590px] text-sm leading-loose text-[#102C30] sm:text-[15px]">
            از اینکه <strong>کافه آرما</strong> رو برای لحظه‌های خاصتون انتخاب می‌کنید، صمیمانه سپاسگزاریم.
            حضور شما، سفارش‌های قشنگتون و لبخندهای مهربونتون، به ما انگیزه میده تا هر روز با عشق بیشتری پذیرای شما باشیم.
          </p>

          <div className="relative z-10 mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B4B52] px-5 py-2.5 text-xs font-bold text-white shadow-sm">
            <span>ممنون که آرما رو انتخاب کردید</span>
            <Heart className="h-3.5 w-3.5 text-[#A8EFEF]" />
          </div>
        </div>
      </section>

      {/* Shahin Shahr Location & Contact Footer */}
      <footer
        id="location"
        className="mx-auto mt-6 mb-10 max-w-[1100px] px-4 sm:px-7"
      >
        <div className="relative overflow-hidden rounded-[26px] bg-[linear-gradient(150deg,#0B4B52_0%,#07353A_100%)] text-white shadow-[0_12px_30px_rgba(11,75,82,0.16)]">
          <GirihTileBackdrop />
          <div className="relative z-10 h-8 w-full overflow-hidden border-b border-white/20 text-white">
            <EslimiFriezeBand className="block h-full w-full" />
          </div>

          <div className="relative z-10 p-6 sm:p-7">
            <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1.3fr_1fr]">
              <div>
                <div className="mb-2.5 flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#20B2B2] text-base font-black text-white">
                    آرما
                  </div>
                  <div>
                    <div className="text-lg font-black">کافه آرما</div>
                    <div className="text-xs text-[#A8EFEF]">
                      قهوه، دمنوش و صبحانه تازه
                    </div>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-white/90">
                  <strong>نشانی:</strong> شاهین‌شهر، سعدی شمالی، خیابان خواجه عبدالله انصاری
                </p>
                <p className="mt-1 text-xs text-white/75">
                  از حضور گرم شما سپاسگزاریم · منتظر دیدار دوباره‌تان هستیم
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href="https://www.instagram.com/arma.coffeehouse"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold whitespace-nowrap text-[#07353A] transition-transform hover:-translate-y-0.5"
                >
                  <Instagram className="h-4 w-4" />
                  <span dir="ltr">@arma.coffeehouse</span>
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=%D8%B4%D8%A7%D9%87%DB%8C%D9%86+%D8%B4%D9%87%D8%B1+%D8%B3%D8%B9%D8%AF%DB%8C+%D8%B4%D9%85%D8%A7%D9%84%DB%8C+%D8%AE%D9%88%D8%A7%D8%AC%D9%87+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D9%84%D9%87+%D8%A7%D9%86%D8%B5%D8%A7%D8%B1%DB%8C"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#20B2B2] px-4 py-2.5 text-xs font-extrabold whitespace-nowrap text-white transition-transform hover:-translate-y-0.5"
                >
                  <MapPin className="h-4 w-4" />
                  <span>مسیریابی روی نقشه</span>
                </a>
                <button
                  type="button"
                  onClick={onCopyAddress}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-xs font-bold whitespace-nowrap text-white transition-transform hover:-translate-y-0.5"
                >
                  <Copy className="h-4 w-4" />
                  <span>کپی نشانی</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3.5 text-xs text-white/75">
              <span>تمامی قیمت‌ها به هزار تومان می‌باشد</span>
              <span>کافه آرما · شاهین‌شهر</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
