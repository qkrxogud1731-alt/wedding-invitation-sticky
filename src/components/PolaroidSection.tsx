import React, { useState } from "react";
import { X } from "lucide-react";
import type { WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";
import { DoubleSparkleDoodle } from "./Decorations";

interface PolaroidSectionProps {
  data: WeddingData;
}

export const PolaroidSection: React.FC<PolaroidSectionProps> = ({ data }) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} relative bg-[#242424] px-4 py-14`}
    >
      <div className="relative mx-auto flex max-w-[368px] items-center justify-center">
        {/* Left Handwritten Words + Bottom-Left Sparkle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 text-center"
        >
          <p className="font-hand-en rotate-3 text-[25px] leading-none font-semibold text-[#FCD592]">
            We&apos;re
          </p>
          <p className="font-hand-en mt-4 -rotate-6 text-[25px] leading-none font-semibold text-[#FCD592]">
            getting
          </p>
          <DoubleSparkleDoodle className="mx-auto mt-4 h-11 w-11" />
        </div>

        {/* Center Vintage Off-White Polaroid Frame */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="폴라로이드 사진 크게 보기"
          className="group relative z-10 w-[184px] bg-[#EFEFED] px-3 pt-3 pb-11 shadow-[0_16px_36px_rgba(0,0,0,0.48)] transition duration-300 hover:scale-[1.02] cursor-zoom-in"
        >
          <div className="aspect-[160/204] w-full overflow-hidden bg-[#2E2C2A]">
            <img
              src={data.images.intro}
              alt={`${data.groom.name} · ${data.bride.name} 폴라로이드 사진`}
              loading="lazy"
              className="h-full w-full object-cover object-[50%_22%] transition duration-500 group-hover:scale-[1.03]"
            />
          </div>
        </button>

        {/* Right Top Sparkle + Handwritten "married!" */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-center"
        >
          <DoubleSparkleDoodle className="mx-auto mb-3 h-11 w-11" />
          <p className="font-hand-en -rotate-12 text-[26px] leading-none font-semibold text-[#FCD592]">
            married!
          </p>
        </div>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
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
            src={data.images.intro}
            alt="폴라로이드 확대 사진"
            className="max-h-[84svh] max-w-full rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </section>
  );
};
