import React, { useState } from "react";
import { X } from "lucide-react";
import type { WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";

interface OurFamilySectionProps {
  data: WeddingData;
}

export const OurFamilySection: React.FC<OurFamilySectionProps> = ({ data }) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} relative border-y border-white/[0.06] bg-[#1C1B1B] px-5 py-16 text-center`}
    >
      {/* Top Subtitle & Main Heading */}
      <p className="text-[11px] font-medium tracking-[0.28em] text-[#E6C584] uppercase">
        OUR FAMILY
      </p>
      <h2 className="mt-2.5 text-[21px] font-semibold tracking-[-0.015em] text-[#F7F7F5]">
        세 식구, 평생의 약속 🐾
      </h2>

      {/* Centered Slightly-Tilted Cream Polaroid with Masking Tape & Gold Sparkles */}
      <div className="relative mx-auto mt-9 flex max-w-[320px] items-center justify-center py-2">
        {/* Subtle Gold Sparkle Decorations Around Polaroid */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-2 text-[16px] text-[#FCD592]/80"
        >
          ✦
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-11 left-6 text-[10px] text-[#E6C584]/55"
        >
          ✦
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-9 text-[15px] text-[#FCD592]/75"
        >
          ✦
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-3 text-[10px] text-[#E6C584]/55"
        >
          ✦
        </span>

        {/* Polaroid Frame */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="세 식구 반지와 까까 발 사진 크게 보기"
          className="group relative z-10 w-[264px] -rotate-[1.5deg] bg-[#F6F1E7] px-3.5 pt-3.5 pb-11 shadow-[0_18px_40px_rgba(0,0,0,0.52)] transition duration-300 hover:rotate-0 hover:scale-[1.015] cursor-zoom-in"
        >
          {/* Top-Center Translucent Masking Tape */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-3.5 left-1/2 z-20 h-[24px] w-[88px] -translate-x-1/2 rotate-[2deg] bg-[#E5DFD3]/75 shadow-[0_2px_6px_rgba(0,0,0,0.16)] backdrop-blur-[1px]"
            style={{
              clipPath:
                "polygon(3% 4%, 97% 0%, 95% 24%, 99% 50%, 95% 76%, 98% 98%, 2% 100%, 5% 74%, 1% 48%, 5% 24%)",
            }}
          />

          {/* Square Photo Area */}
          <div className="aspect-square w-full overflow-hidden bg-[#262524]">
            <img
              src={data.images.familyRings}
              alt="결혼반지를 낀 두 손과 까까의 솜방망이"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
            />
          </div>

          {/* Cursive Polaroid Caption in Bottom Margin */}
          <span className="font-hand-en pointer-events-none absolute right-0 bottom-2.5 left-0 block px-2 text-center text-[15px] leading-none font-semibold tracking-[0.01em] whitespace-nowrap text-[#4B4640]">
            2027. 06. 19 | Tae-hyung <span className="text-[#D9667C]">♥</span>{" "}
            Da-som <span className="text-[#D9667C]">♥</span> Kkakka
          </span>
        </button>
      </div>

      {/* Warm Family Message Copy */}
      <div className="mx-auto mt-9 max-w-[332px]">
        <p className="font-hand-kr text-[21px] leading-[1.45] tracking-[0.01em] text-[#FCD592]">
          결혼반지 둘, 솜방망이 하나 🐾
        </p>

        <div className="mt-5 space-y-4 text-[13.5px] leading-[1.9] tracking-[-0.015em] break-keep text-[#D6D7D3]">
          <p>
            서로의 손을 맞잡은 두 사람 위에
            <br />
            살포시 얹어진 귀여운 솜방망이 하나.
          </p>
          <p>
            이제 둘이 아닌 셋이서,
            <br />
            서로의 든든한 버팀목이 되어
            <br />
            평생 행복하게 잘 살겠습니다.
          </p>
          <p>따뜻한 축복으로 함께해 주세요.</p>
        </div>

        <p className="mt-7 text-[14px] font-medium tracking-[0.08em] text-[#E6C584]">
          태형 · 다솜 · 까까 올림
        </p>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-5 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="닫기"
            className="absolute top-5 right-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={data.images.familyRings}
            alt="세 식구 반지와 까까 발 확대 사진"
            className="max-h-[84svh] max-w-full rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </section>
  );
};
