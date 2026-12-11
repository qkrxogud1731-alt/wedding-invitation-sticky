import React from "react";

/**
 * Sticky-Love signature 134x40 thin white oval section label
 */
export const OvalBadge: React.FC<{ label: string }> = ({ label }) => (
  <div className="mx-auto inline-flex items-center justify-center">
    <svg
      width="134"
      height="40"
      viewBox="0 0 134 40"
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <ellipse
        cx="67"
        cy="20"
        rx="65.5"
        ry="18.5"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="1"
      />
      <text
        x="67"
        y="24.5"
        textAnchor="middle"
        fill="#F7F7F5"
        className="font-oval-serif text-[14.5px] font-medium tracking-[0.06em]"
      >
        {label}
      </text>
    </svg>
  </div>
);

/**
 * Hand-drawn organic dusty-pink heart sticker
 */
export const PinkHandHeart: React.FC<{ className?: string }> = ({
  className = "w-12 h-12",
}) => (
  <svg
    viewBox="0 0 64 60"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M31.6 14.2C27.5 6.4 16.4 3.8 9.6 9.8C2.9 15.7 3.2 26.9 9.8 35.6C16.1 43.9 25.4 50.8 31.1 55.2C32.1 56 33.4 55.9 34.4 55C40.7 49.4 51.2 41.3 56.6 32.1C61.8 23.2 59.8 11.7 51.5 7.4C43.5 3.3 35.2 7.8 31.6 14.2Z"
      fill="#E46C83"
    />
  </svg>
);

/**
 * Hand-drawn white marker scribble heart sticker
 */
export const WhiteScribbleHeart: React.FC<{ className?: string }> = ({
  className = "w-7 h-7",
}) => (
  <svg
    viewBox="0 0 48 46"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M23.8 11.5C20.6 5.2 12.1 3.9 7.2 8.9C2.4 13.8 3.6 22.4 8.9 29C13.8 35.1 20.1 39.8 23.7 42.4C24.4 42.9 25.3 42.8 26 42.1C30.5 37.8 38.4 31.4 42.1 24.3C45.8 17.2 43.8 8.7 37.4 5.9C31.2 3.2 26.2 6.8 23.8 11.5Z"
      fill="#F4F4F2"
      stroke="#F4F4F2"
      strokeWidth="1.2"
      strokeDasharray="3 1"
    />
    <path
      d="M11 14C14 19 19 28 24 36M17 10C20 17 24 26 28 34M29 10C31 16 33 23 35 28"
      stroke="#DCDCD8"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Hand-drawn white double 4-point sparkle stars (✦ ✧)
 */
export const DoubleSparkleDoodle: React.FC<{ className?: string }> = ({
  className = "w-11 h-11",
}) => (
  <svg
    viewBox="0 0 56 56"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Large 4-point star */}
    <path
      d="M22 14C23.2 23.5 24.5 25.2 34 27C24.5 28.5 23.2 30.4 21.5 41C20.2 30.5 18.8 28.6 9 27C18.8 25.4 20.4 23.6 22 14Z"
      stroke="#E6E6E3"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    {/* Smaller offset 4-point star */}
    <path
      d="M40 5C40.7 10.6 41.5 11.6 47 12.6C41.5 13.5 40.7 14.6 39.8 20.5C39 14.6 38.2 13.5 32.8 12.6C38.2 11.7 39.1 10.6 40 5Z"
      stroke="#E6E6E3"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Torn dusty-pink masking tape banner for Cover bottom date
 */
export const TornPinkDateTape: React.FC<{ dateText: string }> = ({
  dateText,
}) => (
  <div className="relative mx-auto w-full max-w-[352px] select-none">
    <svg
      viewBox="0 0 352 82"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.28)]"
    >
      <path
        d="M18 14L48 11.5L96 13.5L154 12L218 14.5L278 13L329 14.5L336 27L339 41L344 55L318 69L296 76.5L248 72L192 70.5L136 73.5L88 69.5L46 72L19 70.5L14 55L8 39L5 25L18 14Z"
        fill="#E36D83"
      />
      {/* Authentic distressed dark ink marks matching Sticky-Love tape */}
      <path
        d="M44 18.5H68M298 22L312 24.5M314 63L332 52M42 63.5H57M23 65.5L27 63"
        stroke="#242424"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-0.5">
      <span className="font-calli-kr text-[29px] font-normal tracking-[0.02em] text-[#242424]">
        {dateText}
      </span>
    </div>
  </div>
);

/**
 * Jagged warm-beige masking tape label ("Groom" / "Bride" / "Ring Bearer")
 */
export const BeigeMaskingTape: React.FC<{
  label: string;
  className?: string;
  wide?: boolean;
}> = ({ label, className = "", wide = false }) => (
  <div
    className={`relative inline-block select-none ${wide ? "w-[114px]" : "w-[94px]"} ${className}`}
  >
    <svg
      viewBox="0 0 96 28"
      preserveAspectRatio="none"
      fill="none"
      className="h-[27px] w-full drop-shadow-sm"
    >
      <path
        d="M3 3L93 2L91 7L94 12L90 17L93 22L91 26L4 27L6 22L2 17L5 12L2 7L3 3Z"
        fill="#E5DFD3"
      />
    </svg>
    <span
      className={`font-hand-en pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap font-semibold text-[#454340] ${
        wide ? "text-[16px] tracking-[0.02em]" : "text-[17px] tracking-[0.04em]"
      }`}
    >
      {label}
    </span>
  </div>
);
