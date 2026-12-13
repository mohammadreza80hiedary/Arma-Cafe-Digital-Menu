import React from 'react';
import { Instagram, MapPin, Sparkles } from 'lucide-react';
import {
  BotehJeghehEmblem,
  EslimiFriezeBand,
  GirihTileBackdrop,
  LachakToranjCorner,
} from '../ornaments/PersianMotifs.tsx';
import { toFa } from '../../utils/persian.ts';

interface HeroHeaderProps {
  totalItems: number;
  availableItems: number;
  totalCategories: number;
  onOpenSommelier: () => void;
  onJumpToLocation: () => void;
}

export function HeroHeader({
  totalItems,
  availableItems,
  totalCategories,
  onOpenSommelier,
  onJumpToLocation,
}: HeroHeaderProps) {
  return (
    <header
      id="top"
      className="relative overflow-hidden bg-[linear-gradient(155deg,#25BBBB_0%,#1AA0A2_48%,#0C5C64_100%)] pt-4 text-white shadow-[0_12px_34px_rgba(11,75,82,0.18)]"
    >
      <GirihTileBackdrop />

      {/* Iranian architectural double frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-3 bottom-11 z-[1] rounded-[22px] border border-white/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4.5 top-4.5 bottom-12.5 z-[1] rounded-[18px] border border-dashed border-white/20"
      />

      {/* Four Lachak-Toranj corners */}
      <LachakToranjCorner className="pointer-events-none absolute top-2 left-2 z-[2] h-20 w-20 text-white/80 sm:h-28 sm:w-28" />
      <LachakToranjCorner className="pointer-events-none absolute top-2 right-2 z-[2] h-20 w-20 -scale-x-100 text-white/80 sm:h-28 sm:w-28" />
      <LachakToranjCorner className="pointer-events-none absolute bottom-10 left-2 z-[2] h-20 w-20 -scale-y-100 text-white/75 sm:h-28 sm:w-28" />
      <LachakToranjCorner className="pointer-events-none absolute right-2 bottom-10 z-[2] h-20 w-20 -scale-100 text-white/75 sm:h-28 sm:w-28" />

      <div className="relative z-[4] mx-auto max-w-[1100px] px-4 sm:px-7">
        {/* Clean 3-zone top bar */}
        <nav
          aria-label="ناوبری بالای صفحه"
          className="mb-5 flex items-center justify-between gap-4 border-b border-white/15 pb-3"
        >
          <a
            href="#location"
            onClick={(e) => {
              e.preventDefault();
              onJumpToLocation();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-white/95 transition-opacity hover:opacity-80 sm:text-sm"
          >
            <MapPin className="h-4 w-4 text-[#DFF9F9]" />
            <span>شاهین‌شهر · سعدی شمالی</span>
          </a>

          <div className="hidden items-center gap-6 text-xs font-medium whitespace-nowrap text-[#DFF9F9] md:flex">
            <a href="#featured" className="transition-colors hover:text-white">
              پیشنهاد ویژه
            </a>
            <a href="#menuRoot" className="transition-colors hover:text-white">
              فهرست نوشیدنی و صبحانه
            </a>
            <a
              href="#location"
              onClick={(e) => {
                e.preventDefault();
                onJumpToLocation();
              }}
              className="transition-colors hover:text-white"
            >
              نشانی و ارتباط
            </a>
          </div>

          <a
            href="https://www.instagram.com/arma.coffeehouse"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#07353A]/35 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white ring-1 ring-white/30 backdrop-blur-sm transition-colors hover:bg-[#07353A]/55"
          >
            <Instagram className="h-3.5 w-3.5" />
            <span dir="ltr">@arma.coffeehouse</span>
          </a>
        </nav>

        {/* Center Persian Arma Emblem */}
        <div className="pt-1 pb-7 text-center sm:pb-9">
          <div className="inline-flex items-center justify-center gap-3 sm:gap-7">
            <BotehJeghehEmblem className="h-20 w-14 shrink-0 text-white/90 drop-shadow-[0_4px_10px_rgba(7,53,58,0.25)] sm:h-28 sm:w-20" />

            <div className="relative inline-flex items-center justify-center gap-4 rounded-[22px] border border-white/40 bg-[#07353A]/28 px-6 py-4 shadow-[0_16px_40px_rgba(7,53,58,0.26)] backdrop-blur-md sm:gap-6 sm:px-9 sm:py-5">
              <span
                aria-hidden="true"
                className="h-16 w-[2px] rounded-full bg-white/90 sm:h-20"
              />
              <div>
                <h1 className="text-[clamp(2rem,5.5vw,3.1rem)] leading-[1.18] font-black tracking-tight text-white [text-wrap:balance]">
                  کافه آرما
                </h1>
                <div className="mt-1.5 flex items-center justify-center gap-2.5 text-sm font-semibold text-[#DFF9F9] sm:text-base">
                  <span className="h-[1.5px] w-6 bg-white/75" />
                  <span>قهوه و بیشتر</span>
                  <span className="h-[1.5px] w-6 bg-white/75" />
                </div>
              </div>
              <span
                aria-hidden="true"
                className="h-16 w-[2px] rounded-full bg-white/90 sm:h-20"
              />
            </div>

            <BotehJeghehEmblem className="h-20 w-14 shrink-0 -scale-x-100 text-white/90 drop-shadow-[0_4px_10px_rgba(7,53,58,0.25)] sm:h-28 sm:w-20" />
          </div>

          <p className="mt-4 text-sm font-semibold text-white/95 sm:text-base">
            طعم خوش لحظه‌ها &nbsp;·&nbsp; قهوه خوب، حال خوب
          </p>

          {/* Clean unboxed typographic summary + primary interactive trigger */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-[#DFF9F9] sm:text-sm">
            <span className="tabular-nums">{toFa(totalItems)} آیتم تخصصی</span>
            <span aria-hidden="true" className="text-white/50">
              ·
            </span>
            <span className="tabular-nums">{toFa(availableItems)} مورد آماده سرو</span>
            <span aria-hidden="true" className="text-white/50">
              ·
            </span>
            <span className="tabular-nums">{toFa(totalCategories)} لاین ویژه</span>
          </div>

          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onOpenSommelier}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold whitespace-nowrap text-[#07353A] shadow-[0_10px_24px_rgba(7,53,58,0.24)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <Sparkles className="h-4 w-4 text-[#148A8C]" />
              <span>پیشنهاد هوشمند باریستا</span>
            </button>
          </div>
        </div>
      </div>

      {/* Rhythmic Iranian Eslimi frieze */}
      <div className="relative z-[3] h-10 w-full overflow-hidden border-t border-white/25 bg-[#07353A]/30 text-white">
        <EslimiFriezeBand className="block h-full w-full" />
      </div>
    </header>
  );
}
