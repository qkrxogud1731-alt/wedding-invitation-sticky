import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { OvalBadge } from "./Decorations";

interface SlideGallerySectionProps {
  images: string[];
}

export const SlideGallerySection: React.FC<SlideGallerySectionProps> = ({
  images: rawImages,
}) => {
  const images = React.useMemo(
    () =>
      rawImages.filter(
        (src) =>
          !/(hero-cutout|og-image|kkakka-tuxedo|family-rings)/i.test(src)
      ),
    [rawImages]
  );
  const { ref, visible } = useReveal<HTMLElement>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  // Keep active thumbnail centered in horizontal strip
  useEffect(() => {
    const strip = thumbStripRef.current;
    if (!strip) return;
    const activeThumb = strip.children[currentIndex] as HTMLElement | undefined;
    if (!activeThumb) return;
    const targetLeft =
      activeThumb.offsetLeft -
      strip.clientWidth / 2 +
      activeThumb.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [currentIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, goNext, goPrev]);

  if (images.length === 0) return null;

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-4 py-14 text-center`}
    >
      <OvalBadge label="GALLERY" />

      <h2 className="mt-5 text-[21px] font-semibold text-[#F7F7F5]">
        웨딩 갤러리
      </h2>

      {/* Main 4:5 Portrait Viewer preventing top head cropping */}
      <div
        className="group relative mx-auto mt-7 aspect-[4/5] w-full max-w-[368px] overflow-hidden rounded-[12px] bg-[#1A1919] shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          if (delta > 40) goPrev();
          if (delta < -40) goNext();
          touchStartX.current = null;
        }}
      >
        <img
          src={images[currentIndex]}
          alt={`웨딩 갤러리 사진 ${currentIndex + 1}`}
          onClick={() => setLightboxOpen(true)}
          className="h-full w-full cursor-zoom-in object-cover object-[50%_20%] transition-opacity duration-300"
        />

        {/* Subtle Left / Right Slide Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="이전 사진"
          className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white/85 backdrop-blur-xs transition hover:bg-black/60 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="다음 사진"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white/85 backdrop-blur-xs transition hover:bg-black/60 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span className="pointer-events-none absolute right-3 bottom-2.5 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] text-white/85 backdrop-blur-xs">
          {currentIndex + 1} / {images.length}
        </span>
      </div>

      {/* Horizontal Square Thumbnail Strip matching Sticky-Love */}
      <div
        ref={thumbStripRef}
        className="no-scrollbar mx-auto mt-4 flex max-w-[368px] gap-2 overflow-x-auto py-1"
      >
        {images.map((src, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`갤러리 ${idx + 1}번 사진 보기`}
              className={`relative h-[54px] w-[54px] shrink-0 overflow-hidden rounded-[8px] transition cursor-pointer ${
                isActive
                  ? "ring-2 ring-white opacity-100"
                  : "opacity-38 hover:opacity-70"
              }`}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-[50%_20%]"
              />
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-4 text-white"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            if (delta > 40) goPrev();
            if (delta < -40) goNext();
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-2 pt-1">
            <span className="text-xs tracking-widest text-white/75">
              {currentIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="갤러리 닫기"
              className="rounded-full bg-white/12 p-2 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden py-3">
            <button
              type="button"
              onClick={goPrev}
              aria-label="이전 사진"
              className="absolute left-1 z-10 rounded-full bg-white/12 p-2.5 text-white hover:bg-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <img
              src={images[currentIndex]}
              alt={`웨딩 갤러리 전체화면 ${currentIndex + 1}`}
              className="max-h-[80svh] max-w-full object-contain select-none"
            />

            <button
              type="button"
              onClick={goNext}
              aria-label="다음 사진"
              className="absolute right-1 z-10 rounded-full bg-white/12 p-2.5 text-white hover:bg-white/25 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="pb-2 text-center text-[11px] text-white/45">
            좌우로 스와이프하여 사진을 넘길 수 있습니다
          </div>
        </div>
      )}
    </section>
  );
};
