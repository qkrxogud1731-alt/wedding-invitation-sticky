import React, { useMemo } from "react";
import type { WeddingData } from "../data/wedding";
import {
  DoubleSparkleDoodle,
  PinkHandHeart,
  TornPinkDateTape,
  WhiteScribbleHeart,
} from "./Decorations";

interface CoverSectionProps {
  data: WeddingData;
  bgmSlot?: React.ReactNode;
}

function formatEnglishTapeDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "June 19, 2027";
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${months[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

export const CoverSection: React.FC<CoverSectionProps> = ({ data, bgmSlot }) => {
  const groomGiven = data.groom.name.slice(-2);
  const brideGiven = data.bride.name.slice(-2);
  const englishDate = useMemo(
    () => formatEnglishTapeDate(data.date),
    [data.date]
  );

  return (
    <section
      aria-label="메인 커버"
      className="relative w-full overflow-hidden bg-[#242424] px-4 pt-9 pb-11"
    >
      {/* Optional floating minimal BGM button at top-right */}
      {bgmSlot && (
        <div className="absolute top-3 right-3 z-30">{bgmSlot}</div>
      )}

      {/* Soft glowing white bokeh dust dots matching Sticky-Love cover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[210px] left-[22px] h-2.5 w-2.5 rounded-full bg-white/70 blur-[2px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[198px] right-[118px] h-3 w-3 rounded-full bg-white/80 blur-[2px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[92px] left-[162px] h-3 w-3 rounded-full bg-white/75 blur-[2.5px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[52px] right-[96px] h-2.5 w-2.5 rounded-full bg-white/75 blur-[2px]"
      />

      {/* 1. Top 2-Line Handwritten Headline (exact Sticky-Love SSFaithfulness) */}
      <div className="relative z-10 text-center">
        <div className="inline-flex items-center justify-center gap-2.5">
          <h1 className="font-calli-kr text-[clamp(38px,11.2vw,46px)] leading-[1.2] font-normal tracking-[0.01em] text-[#F0F0F0]">
            {groomGiven} + {brideGiven} =
          </h1>
          <PinkHandHeart className="h-11 w-11 -rotate-6 drop-shadow-sm sm:h-12 sm:w-12" />
        </div>

        <p className="font-calli-kr mt-1 text-[clamp(38px,11.2vw,46px)] leading-[1.2] font-normal tracking-[0.01em] text-[#F0F0F0]">
          저희 결혼해요!
        </p>
      </div>

      {/* Decorative Doodles around Speech Bubbles */}
      <DoubleSparkleDoodle className="pointer-events-none absolute top-[118px] left-[20px] h-10 w-10 opacity-90 sm:h-11 sm:w-11" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[138px] right-[26px] flex items-end gap-1.5"
      >
        <WhiteScribbleHeart className="h-5 w-5 -rotate-12" />
        <WhiteScribbleHeart className="h-8 w-8 rotate-12" />
      </div>

      {/* 2. Left & Right Peach-Yellow Polygon Speech Bubbles (gathered closer to couple) */}
      <div className="relative z-20 mx-auto mt-4 flex max-w-[332px] translate-y-[22px] items-start justify-between px-1 sm:max-w-[344px]">
        {/* Left Speech Bubble: "소문 들으셨나요?" */}
        <div className="relative w-[138px] translate-x-[6px] -rotate-3 sm:w-[148px] sm:translate-x-[10px]">
          <svg
            viewBox="0 0 160 82"
            fill="none"
            aria-hidden="true"
            className="h-auto w-full drop-shadow-md"
          >
            <path
              d="M6 18L84 4L154 18L148 53L90 56L99 78L72 57L8 58L6 18Z"
              fill="#FCD592"
            />
          </svg>
          <span className="font-calli-kr pointer-events-none absolute inset-x-0 top-[41%] -translate-y-1/2 text-center text-[17.5px] leading-none text-[#181818] sm:text-[18.5px]">
            소문 들으셨나요?
          </span>
        </div>

        {/* Right Speech Bubble: "저희 결혼합니다!" */}
        <div className="relative mt-7 w-[132px] -translate-x-[6px] rotate-6 sm:mt-8 sm:w-[140px] sm:-translate-x-[10px]">
          <svg
            viewBox="0 0 150 78"
            fill="none"
            aria-hidden="true"
            className="h-auto w-full drop-shadow-md"
          >
            <path
              d="M18 6L142 28L148 52L126 60L100 56L81 74L87 54L12 45L4 24L18 6Z"
              fill="#FCD592"
            />
          </svg>
          <span className="font-calli-kr pointer-events-none absolute inset-x-0 top-[45%] -translate-y-1/2 rotate-[8deg] text-center text-[17px] leading-none text-[#181818] sm:text-[18px]">
            저희 결혼합니다!
          </span>
        </div>
      </div>

      {/* 3. Centerpiece Transparent Cutout Couple Photo with Crisp #F7A8B8 Pink Sticker Outline */}
      <div className="relative z-10 mx-auto -mt-10 w-full max-w-[376px] px-0.5">
        {/* Side Doodles flanking the couple */}
        <WhiteScribbleHeart className="pointer-events-none absolute top-[122px] left-[8px] z-20 h-6 w-6 -rotate-12" />
        <DoubleSparkleDoodle className="pointer-events-none absolute top-[116px] right-[6px] z-20 h-10 w-10" />

        <div className="relative mx-auto flex justify-center overflow-visible">
          {/*
           * Visually center the couple's faces & upper bodies (compensating for the
           * bride's wider dress train on the right) and apply subtle +0.8deg vertical balance.
           */}
          <img
            src="/images/hero-cutout.webp"
            alt={`${data.groom.name} · ${data.bride.name} 메인 웨딩 누끼 스티커`}
            fetchPriority="high"
            className="hero-cutout-sticker h-auto w-[98%] max-w-[358px] translate-x-[1.2%] rotate-[0.8deg] select-none"
          />

          {/* Overlapping Pink Hearts at Bottom-Left of Cutout */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 left-7 z-20 flex items-end gap-2"
          >
            <PinkHandHeart className="h-11 w-11 -rotate-12 drop-shadow" />
            <PinkHandHeart className="-mb-3.5 h-8 w-8 rotate-12 drop-shadow" />
          </div>
        </div>
      </div>

      {/* 4. Tiny Right-Aligned 4-Line English Quote */}
      <div className="mt-5 pr-2 text-right">
        <p className="font-calli-kr ml-auto text-[clamp(7.5px,2.1vw,8.5px)] leading-[1.45] tracking-[0.01em] whitespace-nowrap text-[#F0F0F0]/90">
          we are writing our own beautiful chapter today.
          <br />
          no more dreaming about the perfect love, because you are
          <br />
          right here next to me. thank you for being my constant
          <br />
          and my greatest adventure. happy ending is ours.
        </p>
      </div>

      {/* 5. Bottom Torn Pink Masking Tape Date Banner */}
      <div className="mt-4">
        <TornPinkDateTape dateText={englishDate} />
      </div>
    </section>
  );
};
