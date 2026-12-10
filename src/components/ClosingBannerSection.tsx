import React from "react";

interface ClosingBannerSectionProps {
  imageSrc: string;
}

export const ClosingBannerSection: React.FC<ClosingBannerSectionProps> = ({
  imageSrc,
}) => {
  return (
    <section
      aria-label="감사 인사 배너"
      className="relative h-[260px] w-full overflow-hidden bg-[#1A1919]"
    >
      <img
        src={imageSrc}
        alt="웨딩 감사 인사 사진"
        loading="lazy"
        className="h-full w-full object-cover object-[50%_22%]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/15" />

      <div className="absolute inset-x-0 bottom-8 px-6 text-center">
        <p className="text-[15px] font-semibold tracking-[-0.01em] text-white drop-shadow">
          축하해주시는 모든 분들 감사합니다 !
        </p>
      </div>
    </section>
  );
};
